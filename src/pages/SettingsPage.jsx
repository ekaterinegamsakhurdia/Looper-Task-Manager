import { useCallback, useEffect, useMemo, useState } from 'react'
import { KeyRound, Lock, Mail, Plus, Trash2, UserPlus } from 'lucide-react'
import { supabase, createIsolatedClient } from '../lib/supabase'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { OPTION_KINDS, CUSTOM_PROPERTY_TYPES } from '../config/optionKinds'
import { ENTITIES } from '../lib/properties'
import { nextColor, PALETTE } from '../lib/color'
import OptionsEditor from '../components/OptionsEditor'
import StyleGuide from '../components/StyleGuide'
import SkeletonEditor from '../components/SkeletonEditor'
import { PageHeader } from '../components/Dither'
import { morph } from '../lib/morph'
import { Avatar, ConfirmButton, Modal, SelectField, SortableList, Switch } from '../components/ui'

const DATA_TABLES = ['employees', 'clients', 'ad_campaigns', 'tasks', 'config_options', 'workspace_settings']

// ── Option lists (stages, priorities, departments, …) ───────────────────────
function DeleteOptionDialog({ kind, option, others, onClose }) {
  const { rpc, reload, notify } = useData()
  const [usage, setUsage] = useState(null)
  const [moveTo, setMoveTo] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { rpc('option_usage', { p_kind: kind, p_value: option.value }).then(({ data }) => setUsage(Number(data) || 0)) }, [kind, option.value, rpc])

  const confirm = async () => {
    setBusy(true)
    const { error } = await rpc('delete_option', { p_kind: kind, p_value: option.value, p_replacement: moveTo })
    if (!error) { await reload(DATA_TABLES); notify(`Deleted “${option.value}”`); onClose() }
    setBusy(false)
  }
  return (
    <Modal title={`Delete “${option.value}”`} onClose={onClose}>
      {usage === null ? <p className="muted-note">Checking where it is used…</p> : usage === 0
        ? <p>It is not used by any record. It will simply be removed.</p>
        : (
          <>
            <p><strong>{usage}</strong> record{usage === 1 ? ' uses' : 's use'} this option. Where should {usage === 1 ? 'it' : 'they'} go?</p>
            <SelectField options={others.map((o) => ({ value: o.value, label: o.value, color: o.color }))} value={moveTo}
              onChange={setMoveTo} placeholder="Leave empty (no value)" />
          </>)}
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" disabled={busy || usage === null} onClick={confirm}>Delete</button>
      </div>
    </Modal>
  )
}

function OptionsTab() {
  const { getOptions, updateRow, insertRow, rpc, reload, notify, db } = useData()
  const [kind, setKind] = useState(OPTION_KINDS[0].kind)
  const [deleting, setDeleting] = useState(null)
  const [skeletonOf, setSkeletonOf] = useState(null)
  const def = OPTION_KINDS.find((k) => k.kind === kind)
  const options = getOptions(kind, { includeArchived: true })
  const seeded = db.config_options.length > 0

  const handlers = useMemo(() => ({
    onAdd: async (name) => {
      if (options.some((o) => o.value.toLowerCase() === name.toLowerCase())) return notify(`“${name}” already exists`, 'error')
      await insertRow('config_options', { kind, value: name, color: nextColor(options.map((o) => o.color)), sort_order: options.length })
    },
    onRename: async (opt, name) => {
      if (options.some((o) => o.value.toLowerCase() === name.toLowerCase() && o.id !== opt.id)) return notify(`“${name}” already exists`, 'error')
      const { error } = await rpc('rename_option', { p_kind: kind, p_old: opt.value, p_new: name })
      await reload(DATA_TABLES)
      if (!error) notify(`Renamed to “${name}” everywhere`)
    },
    onColor: (opt, color) => updateRow('config_options', opt.id, { color }),
    onFlag: (opt, flag, on) => updateRow('config_options', opt.id, { meta: { ...(opt.meta || {}), [flag]: on } }),
    onArchive: (opt) => updateRow('config_options', opt.id, { archived: !opt.archived }),
    onDelete: (opt) => setDeleting(opt),
    ...(kind === 'task_type' ? { onSkeleton: (opt) => setSkeletonOf(opt.id) } : {}),
    onReorder: (next) => next.forEach((o, i) => { if (db.config_options.find((r) => r.id === o.id)?.sort_order !== i) updateRow('config_options', o.id, { sort_order: i }) }),
  }), [kind, options, insertRow, updateRow, rpc, reload, notify, db.config_options])

  return (
    <div className="settings-split">
      <nav className="kind-list">
        {OPTION_KINDS.map((k) => (
          <button key={k.kind} className={k.kind === kind ? 'active' : ''} onClick={() => setKind(k.kind)}>
            {k.label}<span className="count-note">{getOptions(k.kind, { includeArchived: true }).length}</span></button>))}
      </nav>
      <div className="settings-panel">
        <h3>{def.label}</h3>
        {def.hint && <p className="muted-note">{def.hint}</p>}
        {!seeded && <div className="notice">The option lists are not in your database yet — run <code>supabase/02_defaults.sql</code> in the SQL Editor first.</div>}
        <OptionsEditor options={options} flags={def.flags || []} handlers={handlers} />
        <p className="muted-note">Renaming changes the value on every record that uses it. Hiding keeps existing records but removes it from dropdowns.</p>
      </div>
      {skeletonOf && options.find((o) => o.id === skeletonOf) && <SkeletonEditor option={options.find((o) => o.id === skeletonOf)} onClose={() => setSkeletonOf(null)} />}
      {deleting && <DeleteOptionDialog kind={kind} option={deleting} others={options.filter((o) => o.id !== deleting.id && !o.archived)} onClose={() => setDeleting(null)} />}
    </div>
  )
}

// ── Custom properties ("add a property") ────────────────────────────────────
function CustomPropertyCard({ cp, entityKey, onDelete, dragProps, grip }) {
  const { updateRow, db, notify } = useData()
  const table = ENTITIES[entityKey].table
  const [label, setLabel] = useState(cp.label)
  useEffect(() => setLabel(cp.label), [cp.label])
  const hasOptions = cp.type === 'select' || cp.type === 'multi_select'
  const options = (cp.options || []).map((o) => ({ ...o, id: o.value }))
  const save = (next) => updateRow('custom_properties', cp.id, { options: next.map(({ value, color }) => ({ value, color })) })

  // Rewrites (or clears) a value on every record when an option is renamed / deleted.
  const migrate = (from, to) => {
    for (const r of db[table]) {
      const v = r.custom?.[cp.key]
      if (v === undefined || v === null) continue
      const next = Array.isArray(v) ? v.flatMap((x) => (x === from ? (to ? [to] : []) : [x])) : (v === from ? (to ?? null) : v)
      if (JSON.stringify(next) !== JSON.stringify(v)) updateRow(table, r.id, { custom: { ...r.custom, [cp.key]: next } })
    }
  }
  const handlers = {
    onAdd: (name) => (options.some((o) => o.value.toLowerCase() === name.toLowerCase())
      ? notify(`“${name}” already exists`, 'error') : save([...options, { value: name, color: nextColor(options.map((o) => o.color)) }])),
    onRename: (opt, name) => {
      if (options.some((o) => o.value.toLowerCase() === name.toLowerCase() && o.value !== opt.value)) return notify(`“${name}” already exists`, 'error')
      save(options.map((o) => (o.value === opt.value ? { ...o, value: name } : o))); migrate(opt.value, name)
    },
    onColor: (opt, color) => save(options.map((o) => (o.value === opt.value ? { ...o, color } : o))),
    onFlag: () => {},
    onDelete: (opt) => { save(options.filter((o) => o.value !== opt.value)); migrate(opt.value, null) },
    onReorder: (next) => save(next),
  }
  const typeLabel = CUSTOM_PROPERTY_TYPES.find((t) => t.type === cp.type)?.label || cp.type

  return (
    <div className="prop-card">
      <div className="prop-card-head">
        <span className="opt-grip" title="Drag to reorder" {...dragProps}>{grip}</span>
        <input className="form-input slim" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Property name"
          onBlur={() => label.trim() && label.trim() !== cp.label && updateRow('custom_properties', cp.id, { label: label.trim() })}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
        <span className="chip">{typeLabel}</span>
        <ConfirmButton className="btn btn-ghost danger-text" label="Delete" confirmLabel="Delete property?" icon={<Trash2 size={13} />}
          onConfirm={onDelete} />
      </div>
      {hasOptions && <OptionsEditor options={options} handlers={handlers} />}
    </div>
  )
}

function PropertiesTab() {
  const { db, props, insertRow, updateRow, deleteRow, setSetting, settings, notify } = useData()
  const [entity, setEntity] = useState('tasks')
  const [name, setName] = useState('')
  const [type, setType] = useState('text')
  const customs = db.custom_properties.filter((c) => c.entity === entity).sort((a, b) => a.sort_order - b.sort_order)
  const builtin = props[entity].filter((p) => !p.custom)
  const labels = settings.property_labels || {}

  const add = async () => {
    const label = name.trim()
    if (!label) return
    const key = `cf_${Math.random().toString(36).slice(2, 8)}`
    const { error } = await insertRow('custom_properties', { entity, key, label, type, options: [], sort_order: customs.length })
    if (!error) { setName(''); notify(`Property “${label}” added — find it in the Properties menu of any view`) }
  }
  const rename = (p, label) => {
    const next = { ...labels, [entity]: { ...(labels[entity] || {}) } }
    if (label && label !== p.defaultLabel) next[entity][p.key] = label; else delete next[entity][p.key]
    setSetting('property_labels', next)
  }

  return (
    <div className="settings-panel wide">
      <div className="seg">{Object.entries(ENTITIES).map(([k, d]) => (
        <button key={k} className={entity === k ? 'on' : ''} aria-pressed={entity === k} onClick={() => setEntity(k)}>{d.label}</button>))}</div>

      <h3>Custom properties</h3>
      <p className="muted-note">Extra fields on every {ENTITIES[entity].singular}. They show up in the drawer, in filters, sorting, grouping and in each view's Properties menu.</p>
      <SortableList items={customs} getKey={(c) => c.id}
        onReorder={(next) => next.forEach((c, i) => { if (c.sort_order !== i) updateRow('custom_properties', c.id, { sort_order: i }) })}
        renderItem={(cp, _i, dragProps, grip) => (
          <CustomPropertyCard cp={cp} entityKey={entity} dragProps={dragProps} grip={grip}
            onDelete={() => deleteRow('custom_properties', cp.id)} />)} />
      {customs.length === 0 && <div className="muted-note">No custom properties yet.</div>}
      <div className="opt-add">
        <input className="form-input slim" placeholder="New property name…" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <select className="mini-select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Property type">
          {CUSTOM_PROPERTY_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
        </select>
        <button className="btn btn-ghost" onClick={add} disabled={!name.trim()}><Plus size={14} /> Add property</button>
      </div>

      <h3>Built-in property names</h3>
      <p className="muted-note">Rename how a built-in property is labelled everywhere (e.g. “Stage” → “Status”). Clear the box to restore the original.</p>
      <div className="label-grid">
        {builtin.map((p) => <LabelRow key={p.key} prop={p} onCommit={(l) => rename(p, l)} />)}
      </div>
    </div>
  )
}

function LabelRow({ prop, onCommit }) {
  const [v, setV] = useState(prop.label)
  useEffect(() => setV(prop.label), [prop.label])
  return (
    <label className="label-row"><span className="muted-note">{prop.defaultLabel}</span>
      <input className="form-input slim" value={v} onChange={(e) => setV(e.target.value)}
        onBlur={() => { const t = v.trim(); if (t !== prop.label) onCommit(t === prop.defaultLabel ? '' : t) }}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    </label>
  )
}


// ── Team: people, roles, @usernames, invitations ────────────────────────────
const randomPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from(crypto.getRandomValues(new Uint32Array(12)), (n) => chars[n % chars.length]).join('')
}
const HANDLE_RE = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/
const inviteLink = (token) => `${window.location.origin}/?invite=${token}`
const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

/** Registration link for one person (default), or a login with a password you choose for them. */
function InviteDialog({ person, onClose, onChanged }) {
  const { updateRow, notify, settings } = useData()
  const [token, setToken] = useState(null)
  const [expires, setExpires] = useState(null)
  const [mode, setMode] = useState('link')              // 'link' | 'password'
  const [password, setPassword] = useState(randomPassword)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [done, setDone] = useState(null)                // { password, note }

  const load = useCallback(async (fresh) => {
    setError('')
    if (!fresh) {                                       // reuse a link that is still valid
      const { data } = await supabase.from('employee_invites').select('token,expires_at').eq('employee_id', person.id)
      const cur = data?.[0]
      if (cur && new Date(cur.expires_at) > new Date()) { setToken(cur.token); setExpires(cur.expires_at); return }
    }
    const { data, error: err } = await supabase.rpc('create_invite', { p_employee: person.id })
    if (err) return setError(err.message)
    setToken(data)
    const r = await supabase.from('employee_invites').select('expires_at').eq('employee_id', person.id)
    setExpires(r.data?.[0]?.expires_at || null)
    onChanged?.()
  }, [person.id, onChanged])
  useEffect(() => { load(false) }, [load])

  const link = token ? inviteLink(token) : ''
  const copy = async () => {
    try { await navigator.clipboard.writeText(link) } catch { document.querySelector('input[aria-label="Registration link"]')?.select(); document.execCommand?.('copy') }
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }
  const mailto = `mailto:${encodeURIComponent(person.email)}?subject=${encodeURIComponent(`Your ${settings.app_name} account`)}&body=${encodeURIComponent(
    `Hi ${person.full_name.split(' ')[0]},\n\nPlease create your ${settings.app_name} account here (the link works for 14 days):\n${link}\n\nYou will choose your own password.`)}`

  const createWithPassword = async () => {
    if (password.length < 8) return setError('Use at least 8 characters.')
    setBusy(true); setError('')
    // A separate client, so the developer stays signed in while the account is created.
    const { data, error: err } = await createIsolatedClient().auth.signUp({ email: person.email.trim(), password, options: { data: { invite_token: token } } })
    setBusy(false)
    if (err) return setError(/registered|already/i.test(err.message) ? 'That email already has a login. Use “Reset password” instead.'
      : /database error|invitation/i.test(err.message) ? 'The invitation was refused. Close this window and open it again for a fresh one.' : err.message)
    if (Array.isArray(data?.user?.identities) && data.user.identities.length === 0) return setDone({ note: 'This email already had a login, so nothing was changed. Use “Reset password” if they forgot it.' })
    await supabase.rpc('complete_invite', { p_token: token })
    await updateRow('employees', person.id, { has_login: true })
    const needsConfirm = !data?.session && !data?.user?.email_confirmed_at && !data?.user?.confirmed_at
    setDone({ password, note: needsConfirm
      ? 'Supabase is set to confirm emails: they must click the confirmation link first. To skip that, turn off Authentication → Providers → Email → “Confirm email” in Supabase.'
      : 'They can sign in right away.' })
    notify(`Login created for ${person.full_name}`); onChanged?.()
  }

  return (
    <Modal title={`Invite · ${person.full_name}`} onClose={onClose} width={500}>
      {done ? (<>
        {done.password && (<><p>Login created. Copy this now — it is not shown again:</p>
          <pre aria-label="Login details">{`Email:    ${person.email}\nPassword: ${done.password}`}</pre></>)}
        <p className="muted-note">{done.note}</p>
        <div className="modal-actions"><button className="btn btn-primary" onClick={onClose}>Done</button></div>
      </>) : mode === 'link' ? (<>
        <p className="muted-note">Send this link to <strong>{person.full_name}</strong> ({person.email}). They open it, choose their own password, and they are in. It only works for that email{expires ? <>, until <strong>{fmtDate(expires)}</strong></> : null}, and only once.</p>
        <div className="row-gap">
          <input className="form-input slim grow mono" readOnly value={link} aria-label="Registration link" onFocus={(e) => e.target.select()} />
          <button className="btn btn-primary" onClick={copy} disabled={!token}>{copied ? 'Copied ✓' : 'Copy link'}</button>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="row-gap top">
          <a className="btn btn-ghost" href={token ? mailto : undefined} aria-disabled={!token}><Mail size={13} /> Write email</a>
          <ConfirmButton className="btn btn-ghost" label="Make a new link" confirmLabel="Old link stops working. Sure?" onConfirm={() => load(true)} />
        </div>
        <button type="button" className="link-btn" onClick={() => { setMode('password'); setError('') }}>Or set a temporary password for them instead</button>
        <div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Close</button></div>
      </>) : (<>
        <p className="muted-note">They will sign in with <strong>{person.email}</strong> and this password. Send it privately; they can change it later with “Forgot password?”.</p>
        <div className="field"><label>Temporary password</label>
          <div className="row-gap">
            <input className="form-input slim grow mono" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Temporary password" />
            <button className="btn btn-ghost" type="button" onClick={() => setPassword(randomPassword())}>Generate</button>
          </div></div>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => { setMode('link'); setError('') }}>Back</button>
          <button className="btn btn-primary" disabled={busy || !token} onClick={createWithPassword}><KeyRound size={13} /> {busy ? 'Creating…' : 'Create login'}</button>
        </div>
      </>)}
    </Modal>
  )
}

function TeamRow({ person, roleOptions, deptOptions, pending, onInvite, onRemove }) {
  const { updateRow, notify } = useData()
  const { resetPassword } = useAuth()
  const [name, setName] = useState(person.full_name)
  const [handle, setHandle] = useState(person.username || '')
  const [mail, setMail] = useState(person.email)
  useEffect(() => setName(person.full_name), [person.full_name])
  useEffect(() => setHandle(person.username || ''), [person.username])
  useEffect(() => setMail(person.email), [person.email])

  const commit = (field, value, current) => {
    const v = value.trim()
    if (v === current) return
    if (field === 'full_name' && !v) return setName(current)
    if (field === 'username' && !HANDLE_RE.test(v)) { notify('Usernames use letters, numbers, _ and . only (e.g. nino or mariam.j)', 'error'); return setHandle(current || '') }
    if (field === 'email' && !/^\S+@\S+\.\S+$/.test(v)) { notify('Enter a valid email', 'error'); return setMail(current) }
    updateRow('employees', person.id, { [field]: v }).then(({ error }) => {
      if (error) { if (field === 'username') setHandle(current || ''); if (field === 'email') setMail(current) }
    })
  }
  const blurOnEnter = (e) => e.key === 'Enter' && e.currentTarget.blur()
  const sendReset = async () => {
    const { error } = await resetPassword(person.email)
    notify(error ? error.message : `Password reset email sent to ${person.email}`, error ? 'error' : 'info')
  }
  return (
    <div className={`team-row${person.active === false ? ' inactive' : ''}`}>
      <Avatar name={person.full_name} size={30} />
      <div className="team-id">
        <input className="form-input slim" value={name} aria-label={`Name of ${person.full_name}`} onChange={(e) => setName(e.target.value)}
          onBlur={() => commit('full_name', name, person.full_name)} onKeyDown={blurOnEnter} />
        <input className="form-input slim mono" value={mail} aria-label={`Email of ${person.full_name}`} onChange={(e) => setMail(e.target.value)}
          onBlur={() => commit('email', mail, person.email)} onKeyDown={blurOnEnter} />
      </div>
      <label className="handle"><span>@</span>
        <input className="form-input slim mono" value={handle} aria-label={`Username of ${person.full_name}`} onChange={(e) => setHandle(e.target.value)}
          onBlur={() => commit('username', handle, person.username)} onKeyDown={blurOnEnter} /></label>
      <div className="team-pick"><SelectField options={roleOptions} value={person.role} onChange={(v) => updateRow('employees', person.id, { role: v })} placeholder="Role" width={220} /></div>
      <div className="team-pick"><SelectField options={deptOptions} value={person.department} onChange={(v) => updateRow('employees', person.id, { department: v })} placeholder="Department" width={200} /></div>
      <div className="team-login">
        {person.has_login
          ? <><span className="chip ok-chip">Registered</span><button className="btn btn-ghost sm" onClick={sendReset}><Mail size={12} /> Reset password</button></>
          : <>{pending && <span className="chip warn-chip">Invite sent</span>}
              <button className="btn btn-ghost sm" onClick={() => onInvite(person)}><KeyRound size={12} /> {pending ? 'Link' : 'Invite'}</button></>}
      </div>
      <div className="team-active" title={person.active === false ? 'Inactive: no notifications, hidden from pickers' : 'Active'}>
        <Switch checked={person.active !== false} onChange={(v) => updateRow('employees', person.id, { active: v })} /></div>
      <div className="team-remove">
        <ConfirmButton className="icon-btn danger" icon={<Trash2 size={14} />} label="" confirmLabel="Remove?" title={`Remove ${person.full_name}`} onConfirm={() => onRemove(person)} /></div>
    </div>
  )
}

function TeamTab() {
  const { employees, getOptions, insertRow, notify, reload } = useData()
  const [inviting, setInviting] = useState(null)
  const [pendingIds, setPendingIds] = useState(() => new Set())
  const [form, setForm] = useState({ full_name: '', email: '', role: null, department: null })
  const roleOptions = getOptions('role').map((o) => ({ value: o.value, label: o.value, color: o.color }))
  const deptOptions = getOptions('department').map((o) => ({ value: o.value, label: o.value, color: o.color }))
  const registered = employees.filter((e) => e.has_login).length
  const sorted = [...employees].sort((a, b) => (a.active === false) - (b.active === false) || a.full_name.localeCompare(b.full_name))

  const loadPending = useCallback(async () => {
    const { data } = await supabase.from('employee_invites').select('employee_id,expires_at')
    setPendingIds(new Set((data || []).filter((i) => new Date(i.expires_at) > new Date()).map((i) => i.employee_id)))
  }, [])
  useEffect(() => { loadPending() }, [loadPending])

  const add = async (thenInvite) => {
    if (!form.full_name.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) return notify('Enter a name and a valid email', 'error')
    const { data, error } = await insertRow('employees', { full_name: form.full_name.trim(), email: form.email.trim(), role: form.role, department: form.department })
    if (error) return
    setForm({ full_name: '', email: '', role: null, department: null })
    if (thenInvite) setInviting(data); else notify('Person added. Press Invite to send them a registration link.')
  }
  const remove = async (p) => {
    const { error } = await supabase.rpc('remove_employee', { p_id: p.id })
    if (error) return notify(error.message, 'error')
    await reload(['employees', 'tasks', 'notifications', 'clients'])
    notify(`${p.full_name} was removed. Their tasks are now unassigned.`)
  }
  return (
    <div className="settings-panel wide team-panel">
      <div className="card">
        <h3>Team <span className="count-note">{employees.length} people · {registered} registered</span></h3>
        <p className="muted-note"><strong>How people join:</strong> add them here, press <strong>Invite</strong>, and send them the link. They open it, choose their own password and are in; nobody can register without a link from you. Their email here must be the one they register with. <strong>Inactive</strong> people stop receiving notifications and vanish from pickers but keep their history; the bin <strong>removes</strong> them for good (their tasks stay, unassigned). Roles live in <strong>Options → Team roles</strong>; the “Can open Reports” flag decides who sees Reports.</p>
        <div className="team-head"><span /><span>Name · email</span><span>Username</span><span>Role</span><span>Department</span><span>Account</span><span>Active</span><span /></div>
        {sorted.map((p) => <TeamRow key={p.id} person={p} roleOptions={roleOptions} deptOptions={deptOptions} pending={pendingIds.has(p.id)} onInvite={setInviting} onRemove={remove} />)}
        {employees.length === 0 && <div className="empty-state">No one on the team yet. Add the first person below.</div>}
      </div>
      <div className="card">
        <h3>Add a person</h3>
        <div className="team-add">
          <input className="form-input slim" placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} aria-label="New person name" />
          <input className="form-input slim" placeholder="name@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-label="New person email" />
          <SelectField options={roleOptions} value={form.role} onChange={(v) => setForm({ ...form, role: v })} placeholder="Role" width={220} />
          <SelectField options={deptOptions} value={form.department} onChange={(v) => setForm({ ...form, department: v })} placeholder="Department" width={200} />
          <button className="btn btn-ghost" onClick={() => add(false)}><UserPlus size={14} /> Add</button>
          <button className="btn btn-primary" onClick={() => add(true)}><Mail size={14} /> Add &amp; get link</button>
        </div>
      </div>
      {inviting && <InviteDialog person={inviting} onClose={() => { setInviting(null); loadPending() }} onChanged={loadPending} />}
    </div>
  )
}

// ── Workspace (branding, thresholds, developer accounts) ────────────────────
function Field({ label, children, hint }) {
  return <div className="field"><label>{label}</label>{children}{hint && <div className="muted-note">{hint}</div>}</div>
}
function TextSetting({ name, settingKey, maxLength, type = 'text' }) {
  const { settings, setSetting } = useData()
  const cur = settings[settingKey]
  const [v, setV] = useState(cur)
  useEffect(() => setV(cur), [cur])
  const commit = () => {
    const out = type === 'number' ? Math.max(1, Number(v) || 1) : v.trim()
    if (out !== cur && out !== '') setSetting(settingKey, out); else setV(cur)
  }
  return <input className="form-input slim" aria-label={name} type={type} maxLength={maxLength} value={v} onChange={(e) => setV(e.target.value)}
    onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
}

function AdminsCard() {
  const { email } = useAuth()
  const { notify } = useData()
  const [admins, setAdmins] = useState([])
  const [input, setInput] = useState('')
  const load = useCallback(() => supabase.from('app_admins').select('*').order('created_at').then(({ data }) => setAdmins(data || [])), [])
  useEffect(() => { load() }, [load])
  const add = async () => {
    const e = input.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(e)) return notify('Enter a valid email', 'error')
    const { error } = await supabase.from('app_admins').insert({ email: e })
    if (error) return notify(error.message, 'error')
    setInput(''); load()
  }
  const remove = async (e) => { const { error } = await supabase.from('app_admins').delete().eq('email', e); if (error) notify(error.message, 'error'); load() }
  return (
    <div className="card">
      <h3>Developer accounts</h3>
      <p className="muted-note">These emails get the full customization kit after they sign in (the account must exist in Supabase → Authentication).</p>
      {admins.map((a) => (
        <div className="admin-row" key={a.email}>
          <span className="grow">{a.email}{a.email.toLowerCase() === (email || '').toLowerCase() && <span className="chip">you</span>}</span>
          {a.email.toLowerCase() !== (email || '').toLowerCase() && <ConfirmButton className="btn btn-ghost danger-text" label="Remove" confirmLabel="Confirm remove" onConfirm={() => remove(a.email)} />}
        </div>))}
      <div className="opt-add">
        <input className="form-input slim" placeholder="name@company.com" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn btn-ghost" onClick={add}><UserPlus size={14} /> Add developer</button>
      </div>
    </div>
  )
}

function AccessCard() {
  const { settings, setSetting, employees } = useData()
  const on = settings.require_login
  const withLogin = employees.filter((e) => e.has_login && e.active !== false).length
  return (
    <div className="card">
      <h3>Access</h3>
      <div className="access-row">
        <div className="grow">
          <strong>{on ? 'Database is locked to signed-in people' : 'Database is open (test mode)'}</strong>
          <div className="muted-note">The site always opens on the sign-in page, and each person lands on their own dashboard after signing in. {on
            ? 'The database also refuses anyone who is not a signed-in, active team member.'
            : 'The database itself still answers visitors who are not signed in, so anyone who knows the project key could read it. Lock it before real work starts.'}</div>
          <div className="muted-note">{withLogin} of {employees.filter((e) => e.active !== false).length} active people have a login (Team tab).</div>
        </div>
        {on
          ? <ConfirmButton className="btn btn-ghost" label="Open the database again (test mode)" confirmLabel="Click again to open it up" onConfirm={() => setSetting('require_login', false)} />
          : <ConfirmButton className="btn btn-primary" label="Lock the database" confirmLabel="Click again — only signed-in people" onConfirm={() => setSetting('require_login', true)} />}
      </div>
    </div>
  )
}

function WorkspaceTab() {
  const { settings, setSetting, getOptions } = useData()
  const stages = getOptions('stage')
  return (
    <div className="settings-panel wide">
      <AccessCard />
      <div className="card">
        <h3>Branding</h3>
        <div className="field-grid">
          <Field label="App name"><TextSetting name="App name" settingKey="app_name" /></Field>
          <Field label="Organisation"><TextSetting name="Organisation" settingKey="org_name" /></Field>
          <Field label="Logo letters"><TextSetting name="Logo letters" settingKey="logo_text" maxLength={3} /></Field>
        </div>
        <Field label="Accent colour" hint="Buttons, selected tabs and highlights.">
          <div className="accent-row">
            {PALETTE.filter((c) => c !== '#6B7280' && c !== '#94A3B8').map((c) => (
              <button key={c} className={`swatch${settings.accent.toLowerCase() === c.toLowerCase() ? ' sel' : ''}`} style={{ background: c }}
                aria-label={`Accent ${c}`} onClick={() => setSetting('accent', c)} />))}
            <input type="color" value={settings.accent} onChange={(e) => setSetting('accent', e.target.value)} aria-label="Custom accent colour" />
          </div>
        </Field>
      </div>

      <div className="card">
        <h3>Behaviour</h3>
        <div className="field-grid">
          <Field label="Report due after (days)" hint="Ad campaigns without a report for this long show “Report due”."><TextSetting name="Report due days" settingKey="report_due_days" type="number" /></Field>
          <Field label="Bounce moves task to" hint="Stage a task jumps to when an AM bounces it.">
            <SelectField options={stages.map((s) => ({ value: s.value, label: s.value, color: s.color }))} value={settings.bounce_stage}
              onChange={(v) => setSetting('bounce_stage', v)} placeholder="Don't change the stage" />
          </Field>
          <Field label="Forwarding to a campaign moves task to" hint="Stage a task jumps to when it is forwarded to an ad campaign (skipped if it is already delivered).">
            <SelectField options={stages.map((o) => ({ value: o.value, label: o.value, color: o.color }))} value={settings.forward_stage}
              onChange={(v) => setSetting('forward_stage', v)} placeholder="Don't change the stage" />
          </Field>
        </div>
      </div>

      <AdminsCard />
    </div>
  )
}

export default function SettingsPage({ onSignIn }) {
  const { isDeveloper } = useData()      // false while viewing as a colleague
  const [tab, setTab] = useState('options')
  if (!isDeveloper) {
    return (
      <div className="center-card"><Lock size={28} />
        <h2>Developer only</h2>
        <p className="muted-note">Customize is available to the developer account.</p>
        <button className="btn btn-primary" onClick={onSignIn}>Sign in</button>
      </div>)
  }
  return (
    <div className="settings">
      <PageHeader title="Customize" tone="blue" subtitle="Everything here changes the app for everyone, instantly." />
      <div className="tab-bar" role="tablist" aria-label="Customize sections">
        {[['options', 'Options & colours'], ['team', 'Team'], ['properties', 'Properties'], ['workspace', 'Workspace'], ['style', 'Style guide']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`tab-btn${tab === k ? ' active' : ''}`} onClick={() => morph(() => setTab(k))}>{l}</button>))}
      </div>
      {tab === 'options' && <OptionsTab />}
      {tab === 'team' && <TeamTab />}
      {tab === 'properties' && <PropertiesTab />}
      {tab === 'workspace' && <WorkspaceTab />}
      {tab === 'style' && <StyleGuide />}
    </div>
  )
}
