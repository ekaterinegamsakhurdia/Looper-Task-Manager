import { emitFx } from '../lib/dither'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { BRAND } from '../config/brand'
import { buildProps } from '../lib/properties'
import { daysBetween, localToday } from '../lib/filters'
import { useAuth } from './AuthContext'

// Everything is loaded once (paged, 1000 rows per request) and kept in memory, so
// Notion-style filters / sorts / groups run instantly in the browser. Realtime
// keeps every browser in sync.
const TABLES = ['employees', 'clients', 'ad_campaigns', 'tasks', 'revision_log',
  'config_options', 'saved_views', 'custom_properties', 'workspace_settings']
const PK = (t) => (t === 'workspace_settings' ? 'key' : 'id')
const ORDER = (t) => (t === 'workspace_settings' ? ['key'] : ['created_at', 'id'])
const PAGE = 1000

async function fetchAll(table) {
  const out = []
  for (let from = 0; ; from += PAGE) {
    let q = supabase.from(table).select('*')
    for (const col of ORDER(table)) q = q.order(col, { ascending: true })
    const { data, error } = await q.range(from, from + PAGE - 1)
    if (error) throw error
    out.push(...data)
    if (data.length < PAGE) break
  }
  return out
}

const friendly = (error) => {
  const m = error?.message || ''
  if (/different client/i.test(m)) return 'That ad campaign belongs to a different client.'
  if (/row-level security|permission denied/i.test(m)) return 'You are not allowed to change this.'
  return m || 'Something went wrong'
}

const DataCtx = createContext(null)
export const useData = () => useContext(DataCtx)

export function DataProvider({ children }) {
  const { session, isDeveloper, checking } = useAuth()
  const userId = session?.user?.id ?? null
  const [db, setDb] = useState(() => Object.fromEntries(TABLES.map((t) => [t, []])))
  const dbRef = useRef(db); dbRef.current = db
  const [status, setStatus] = useState({ loading: true, error: null })
  const [toasts, setToasts] = useState([])
  const [inbox, setInbox] = useState([])
  const meRef = useRef(null)          // who is acting — stamped on task changes so notifications know the actor
  const [viewingAs, setViewingAsState] = useState(() => {
    try { return localStorage.getItem(`${BRAND.slug}:viewing-as`) || undefined } catch { return undefined }
  })

  const notify = useCallback((message, type = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 6000 : 2400)
  }, [])

  const loadTable = useCallback(async (t) => {
    const rows = await fetchAll(t)
    setDb((d) => ({ ...d, [t]: rows }))
  }, [])
  const reload = useCallback((tables = TABLES) => Promise.all(tables.map(loadTable)), [loadTable])

  // (Re)load everything when the signed-in person changes: row-level security decides what comes back.
  useEffect(() => {
    setStatus((s) => ({ ...s, loading: true }))
    reload().then(() => setStatus({ loading: false, error: null }))
      .catch((e) => setStatus({ loading: false, error: e.message || String(e) }))
  }, [reload, userId])

  // Realtime: apply row-level changes from any browser.
  useEffect(() => {
    const ch = supabase.channel('looper-db')
    TABLES.forEach((t) => ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, (p) => {
      const pk = PK(t)
      setDb((d) => {
        const rows = d[t]
        if (p.eventType === 'INSERT') return rows.some((r) => r[pk] === p.new[pk]) ? d : { ...d, [t]: [...rows, p.new] }
        if (p.eventType === 'UPDATE') return { ...d, [t]: rows.map((r) => (r[pk] === p.new[pk] ? { ...r, ...p.new } : r)) }
        if (p.eventType === 'DELETE') return { ...d, [t]: rows.filter((r) => r[pk] !== p.old[pk]) }
        return d
      })
    }))
    ch.subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [userId])

  // ── Mutations (optimistic; the saved row — including trigger-set columns — replaces the guess) ──
  const updateRow = useCallback(async (table, id, patch, { actor = meRef.current } = {}) => {
    const pk = PK(table)
    const prevStage = table === 'tasks' && patch.stage !== undefined ? dbRef.current.tasks.find((r) => r[pk] === id)?.stage : undefined
    const full = table === 'tasks' ? { ...patch, last_actor_id: actor } : patch
    setDb((d) => ({ ...d, [table]: d[table].map((r) => (r[pk] === id ? { ...r, ...full } : r)) }))
    const { data, error } = await supabase.from(table).update(full).eq(pk, id).select()
    if (error || !data || data.length === 0) {
      notify(error ? friendly(error) : 'You are not allowed to change this.', 'error')
      loadTable(table)
      return { error: error || new Error('not allowed') }
    }
    setDb((d) => ({ ...d, [table]: d[table].map((r) => (r[pk] === id ? { ...r, ...data[0] } : r)) }))
    if (prevStage !== undefined) emitFx('task-updated', { id, from: prevStage, to: data[0].stage })
    return { data: data[0] }
  }, [notify, loadTable])

  const insertRow = useCallback(async (table, row, { actor = meRef.current } = {}) => {
    const full = table === 'tasks' ? { created_by: actor, last_actor_id: actor, ...row }
      : (table === 'clients' || table === 'ad_campaigns') ? { created_by: actor, ...row }    // whoever creates it owns it ("My …" views)
      : row
    const { data, error } = await supabase.from(table).insert(full).select().single()
    if (error) { notify(friendly(error), 'error'); return { error } }
    const pk = PK(table)
    setDb((d) => (d[table].some((r) => r[pk] === data[pk]) ? d : { ...d, [table]: [...d[table], data] }))
    return { data }
  }, [notify])

  const deleteRow = useCallback(async (table, id) => {
    const pk = PK(table)
    setDb((d) => ({ ...d, [table]: d[table].filter((r) => r[pk] !== id) }))
    const { error } = await supabase.from(table).delete().eq(pk, id)
    if (error) { notify(friendly(error), 'error'); loadTable(table); return { error } }
    return {}
  }, [notify, loadTable])

  const setSetting = useCallback(async (key, value) => {
    setDb((d) => {
      const has = d.workspace_settings.some((r) => r.key === key)
      return { ...d, workspace_settings: has
        ? d.workspace_settings.map((r) => (r.key === key ? { ...r, value } : r))
        : [...d.workspace_settings, { key, value }] }
    })
    const { error } = await supabase.from('workspace_settings').upsert({ key, value })
    if (error) { notify(friendly(error), 'error'); loadTable('workspace_settings') }
    return { error }
  }, [notify, loadTable])

  const rpc = useCallback(async (fn, args) => {
    const { data, error } = await supabase.rpc(fn, args)
    if (error) notify(friendly(error), 'error')
    return { data, error }
  }, [notify])

  // ── Settings / options ────────────────────────────────────────────────────
  const settings = useMemo(() => {
    const m = Object.fromEntries(db.workspace_settings.map((r) => [r.key, r.value]))
    return {
      app_name: m.app_name ?? BRAND.appName,
      org_name: m.org_name ?? BRAND.orgName,
      logo_text: m.logo_text ?? BRAND.logoText,
      accent: m.accent ?? BRAND.accent,
      report_due_days: Number(m.report_due_days ?? BRAND.reportDueDays),
      bounce_stage: 'bounce_stage' in m ? m.bounce_stage : BRAND.bounceStage,
      forward_stage: 'forward_stage' in m ? m.forward_stage : BRAND.forwardStage,
      require_login: m.require_login === true,
      property_labels: m.property_labels ?? {},
    }
  }, [db.workspace_settings])

  const optionsByKind = useMemo(() => {
    const out = {}
    for (const r of db.config_options) (out[r.kind] ||= []).push(r)
    for (const k of Object.keys(out)) out[k].sort((a, b) => a.sort_order - b.sort_order)
    return out
  }, [db.config_options])

  const getOptions = useCallback((kind, { includeArchived = false } = {}) => {
    let list = optionsByKind[kind]
    if (!list && db.config_options.length === 0) { // database not seeded yet → brand.js defaults
      list = (BRAND.options[kind] || []).map((o, i) => ({ id: `default-${kind}-${i}`, kind, value: o.value, color: o.color, sort_order: i, archived: false, meta: o.meta || {} }))
    }
    list = list || []
    return (includeArchived ? list : list.filter((o) => !o.archived)).map((o) => ({
      id: o.id, value: o.value, label: o.value, color: o.color, meta: o.meta || {}, archived: o.archived,
    }))
  }, [optionsByKind, db.config_options.length])

  const optionMeta = useCallback((kind, value) =>
    getOptions(kind, { includeArchived: true }).find((o) => o.value === value) || null, [getOptions])

  // ── Lookup maps ───────────────────────────────────────────────────────────
  const maps = useMemo(() => {
    const by = (rows, label) => new Map(rows.map((r) => [String(r.id), r[label] || 'Untitled']))
    return {
      employees: by(db.employees, 'full_name'), clients: by(db.clients, 'name'),
      campaigns: by(db.ad_campaigns, 'name'), tasks: by(db.tasks, 'title'),
    }
  }, [db.employees, db.clients, db.ad_campaigns, db.tasks])

  const sourceOptions = useMemo(() => {
    const mk = (rows, label) => rows.map((r) => ({ value: r.id, label: r[label] || 'Untitled' }))
      .sort((a, b) => String(a.label).localeCompare(String(b.label)))
    return { employees: mk(db.employees.filter((e) => e.active !== false), 'full_name'), clients: mk(db.clients, 'name'),
      campaigns: mk(db.ad_campaigns, 'name'), tasks: mk(db.tasks, 'title') }
  }, [db.employees, db.clients, db.ad_campaigns, db.tasks])

  const optionsFor = useCallback((prop, { includeArchived = false } = {}) => {
    if (prop.options) return prop.options.map((o) => ({ value: o.value, label: o.label || o.value, color: o.color || null }))
    if (prop.kind) return getOptions(prop.kind, { includeArchived })
    if (prop.source === 'employees' && includeArchived) // keep showing deactivated people on old records
      return db.employees.map((r) => ({ value: r.id, label: r.full_name })).sort((a, b) => a.label.localeCompare(b.label))
    if (prop.source) return sourceOptions[prop.source] || []
    return []
  }, [getOptions, sourceOptions, db.employees])

  const labelFor = useCallback((prop, value) => {
    if (value === null || value === undefined || value === '') return ''
    if (prop.source) return maps[prop.source]?.get(String(value)) ?? '(deleted)'
    return String(value)
  }, [maps])

  // ── Derived rows (joins computed client-side) ─────────────────────────────
  const today = localToday()
  const props = useMemo(() => Object.fromEntries(
    ['tasks', 'clients', 'campaigns'].map((e) => [e, buildProps(e, db.custom_properties, settings.property_labels)])
  ), [db.custom_properties, settings.property_labels])

  const rows = useMemo(() => {
    const stageMeta = new Map(getOptions('stage', { includeArchived: true }).map((o) => [o.value, o.meta]))
    const campMeta = new Map(getOptions('campaign_status', { includeArchived: true }).map((o) => [o.value, o.meta]))
    const lower = (...xs) => xs.filter(Boolean).join(' ').toLowerCase()
    const clientById = new Map(db.clients.map((c) => [c.id, c]))
    const push = (m, k, v) => { (m.get(k) || m.set(k, []).get(k)).push(v) }

    const tasksByCampaign = new Map(), tasksByClient = new Map(), openByClient = new Map()
    const tasks = db.tasks.map((t) => {
      const complete = !!stageMeta.get(t.stage)?.complete
      if (t.campaign_id != null) push(tasksByCampaign, t.campaign_id, t.id)
      push(tasksByClient, t.client_id, t.id)
      if (!complete) openByClient.set(t.client_id, (openByClient.get(t.client_id) || 0) + 1)
      return {
        ...t,
        am_id: clientById.get(t.client_id)?.am_owner_id ?? null,
        _complete: complete,
        _search: lower(t.title, t.description, maps.clients.get(String(t.client_id)), maps.campaigns.get(String(t.campaign_id)),
          ...(t.assigned_to || []).map((id) => maps.employees.get(String(id)))),
      }
    })
    const campaignsByClient = new Map()
    for (const c of db.ad_campaigns) push(campaignsByClient, c.client_id, c.id)

    const clients = db.clients.map((c) => ({
      ...c, tasks: tasksByClient.get(c.id) || [], open_tasks: openByClient.get(c.id) || 0, campaigns: campaignsByClient.get(c.id) || [],
      _search: lower(c.name, c.industry, c.tier),
    }))
    const campaigns = db.ad_campaigns.map((c) => {
      const complete = !!campMeta.get(c.status)?.complete
      let report_state = 'New'
      if (complete) report_state = 'Closed'
      else if (c.last_reported) report_state = daysBetween(c.last_reported, today) >= settings.report_due_days ? 'Report due' : 'Reported'
      else if (c.start_date && daysBetween(c.start_date, today) >= settings.report_due_days) report_state = 'Report due'
      return { ...c, tasks: tasksByCampaign.get(c.id) || [], report_state, _complete: complete,
        _search: lower(c.name, maps.clients.get(String(c.client_id))) }
    })
    return { tasks, clients, campaigns }
  }, [db, maps, getOptions, settings.report_due_days, today])

  // ── Who am I? ─────────────────────────────────────────────────────────────
  // Accounts mode: the signed-in email → employee. Test mode / developer: "Viewing as".
  const sessionEmployee = useMemo(() => {
    const mail = session?.user?.email?.toLowerCase()
    return mail ? db.employees.find((e) => e.email.toLowerCase() === mail && e.active !== false) || null : null
  }, [session, db.employees])
  const lockedToSession = !!sessionEmployee && !isDeveloper     // regular team members can't impersonate
  const meId = lockedToSession ? sessionEmployee.id
    : viewingAs === 'none' ? null
    : (viewingAs && db.employees.some((e) => e.id === viewingAs) ? viewingAs : sessionEmployee?.id ?? null)
  const me = db.employees.find((e) => e.id === meId) || null
  meRef.current = meId
  const setViewingAs = useCallback((id) => {
    setViewingAsState(id || 'none')
    try { localStorage.setItem(`${BRAND.slug}:viewing-as`, id || 'none') } catch { /* ignore */ }
  }, [])

  // "Viewing as" a colleague means seeing exactly what they see: the developer's own powers (Customize, Reports,
  // editing skeletons and views…) switch off until the developer goes back to "Nobody" or to their own name.
  const impersonating = isDeveloper && !!meId && meId !== sessionEmployee?.id
  const actingDeveloper = isDeveloper && !impersonating
  // Reports: developer account, or a Delivery Manager (the person being viewed, when impersonating).
  const roleOfActor = String((impersonating ? me : sessionEmployee)?.role || '').trim().toLowerCase()
  const canViewReports = actingDeveloper || roleOfActor === 'delivery manager'

  // The site always opens on the sign-in page. 'login' = nobody signed in · 'noaccess' = signed in, but not on the team · 'ok'
  // (`require_login` only decides whether the DATABASE also refuses visitors who are not signed in.)
  const access = !session ? 'login'
    : (checking ? 'checking' : (isDeveloper || sessionEmployee) ? 'ok' : 'noaccess')

  // ── Inbox ─────────────────────────────────────────────────────────────────
  const loadInbox = useCallback(async () => {
    if (!meId) { setInbox([]); return }
    const { data, error } = await supabase.from('notifications').select('*').eq('recipient_id', meId)
      .order('created_at', { ascending: false }).limit(200)
    if (!error) setInbox(data || [])
  }, [meId])
  useEffect(() => { loadInbox() }, [loadInbox])
  useEffect(() => {   // realtime + a gentle poll as a fallback
    if (!meId) return undefined
    const ch = supabase.channel(`inbox-${meId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${meId}` }, (p) => {
        setInbox((list) => {
          if (p.eventType === 'DELETE') return list.filter((n) => n.id !== p.old.id)
          const rest = list.filter((n) => n.id !== p.new.id)
          return [p.new, ...rest].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
        })
      }).subscribe()
    const t = setInterval(loadInbox, 30000)
    window.addEventListener('focus', loadInbox)
    return () => { supabase.removeChannel(ch); clearInterval(t); window.removeEventListener('focus', loadInbox) }
  }, [meId, loadInbox])

  const setRead = useCallback(async (ids, read = true) => {
    if (!ids.length) return
    const stamp = read ? new Date().toISOString() : null
    setInbox((list) => list.map((n) => (ids.includes(n.id) ? { ...n, read_at: stamp } : n)))
    const { error } = await supabase.from('notifications').update({ read_at: stamp }).in('id', ids)
    if (error) { notify(friendly(error), 'error'); loadInbox() }
  }, [notify, loadInbox])
  const markAllRead = useCallback(() => setRead(inbox.filter((n) => !n.read_at).map((n) => n.id)), [inbox, setRead])
  const unreadCount = useMemo(() => inbox.filter((n) => !n.read_at).length, [inbox])

  // ── Forward a finished task to one of its client's ad campaigns ───────────
  // Everything on the task (brief, links, comments, revisions…) stays attached to it and is
  // shown inside the campaign. campaignId = null takes it back.
  const forwardTask = useCallback(async (taskId, campaignId) => {
    const task = db.tasks.find((t) => t.id === taskId)
    if (!task) return { error: new Error('Task not found') }
    const patch = { campaign_id: campaignId }
    if (campaignId != null && settings.forward_stage) {
      const meta = optionMeta('stage', task.stage)?.meta || {}
      const targetExists = getOptions('stage').some((o) => o.value === settings.forward_stage)
      if (targetExists && !meta.delivered) patch.stage = settings.forward_stage
    }
    const res = await updateRow('tasks', taskId, patch)
    if (!res.error) notify(campaignId == null ? 'Task taken back from the campaign' : `Forwarded to “${maps.campaigns.get(String(campaignId))}”`)
    return res
  }, [db.tasks, settings.forward_stage, optionMeta, getOptions, updateRow, notify, maps.campaigns])

  const value = useMemo(() => ({
    db, status, toasts, notify, reload, updateRow, insertRow, deleteRow, setSetting, rpc,
    settings, getOptions, optionMeta, optionsFor, labelFor, props, rows, maps,
    employees: db.employees, me, meId, setViewingAs, isDeveloper: actingDeveloper, realDeveloper: isDeveloper, impersonating, lockedToSession, sessionEmployee, canViewReports, access,
    inbox, unreadCount, setRead, markAllRead, loadInbox, forwardTask,
    views: db.saved_views, today,
  }), [db, status, toasts, notify, reload, updateRow, insertRow, deleteRow, setSetting, rpc,
    settings, getOptions, optionMeta, optionsFor, labelFor, props, rows, maps, me, meId, setViewingAs, isDeveloper, actingDeveloper, impersonating,
    lockedToSession, sessionEmployee, canViewReports, access, inbox, unreadCount, setRead, markAllRead, loadInbox, forwardTask, today])

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>
}
