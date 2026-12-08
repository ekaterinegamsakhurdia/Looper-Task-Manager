// Delivery report maths — pure functions, no React (tested in report.test.js).
//
//  • A task is DELIVERED on the day it first reached a stage flagged "Counts as delivered"
//    (tasks.delivered_at; older rows fall back to updated_at while they sit in such a stage).
//  • A BOUNCE is a revision_log row (internal = higher-ups, client = the client) counted on
//    the day it was logged, whether or not the task was delivered later.
//  • Posts / videos come from the "Counts as post / video" flags on task types.

const pad = (n) => String(n).padStart(2, '0')
const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MONTH_SHORT = MONTHS.map((m) => m.slice(0, 3))

/** Local calendar day (YYYY-MM-DD) of a timestamp or date string. */
export function localDay(value) {
  if (!value) return null
  const s = String(value)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  const d = new Date(s)
  if (isNaN(d)) return null
  return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate())
}

/** period = { kind: 'month' | 'year', year, month (1-12, months only) } */
export function currentPeriod(kind, todayStr) {
  const [y, m] = todayStr.split('-').map(Number)
  return kind === 'year' ? { kind, year: y } : { kind: 'month', year: y, month: m }
}
export function shiftPeriod(p, delta) {
  if (p.kind === 'year') return { kind: 'year', year: p.year + delta }
  const idx = p.year * 12 + (p.month - 1) + delta
  return { kind: 'month', year: Math.floor(idx / 12), month: (idx % 12) + 1 }
}
export const periodLabel = (p) => (p.kind === 'year' ? String(p.year) : `${MONTHS[p.month - 1]} ${p.year}`)

/** Date range [start, end) and the chart buckets (days of a month / months of a year). */
export function periodRange(p) {
  if (p.kind === 'year') {
    const buckets = Array.from({ length: 12 }, (_, i) => ({
      key: ymd(p.year, i + 1, 1), label: MONTH_SHORT[i], start: ymd(p.year, i + 1, 1), end: i === 11 ? ymd(p.year + 1, 1, 1) : ymd(p.year, i + 2, 1),
    }))
    return { start: ymd(p.year, 1, 1), end: ymd(p.year + 1, 1, 1), buckets }
  }
  const days = new Date(p.year, p.month, 0).getDate()
  const next = p.month === 12 ? ymd(p.year + 1, 1, 1) : ymd(p.year, p.month + 1, 1)
  const buckets = Array.from({ length: days }, (_, i) => ({
    key: ymd(p.year, p.month, i + 1), label: String(i + 1), start: ymd(p.year, p.month, i + 1), end: i + 1 === days ? next : ymd(p.year, p.month, i + 2),
  }))
  return { start: ymd(p.year, p.month, 1), end: next, buckets }
}

const inRange = (day, r) => !!day && day >= r.start && day < r.end

/**
 * tasks:      raw task rows
 * revisions:  raw revision_log rows
 * stageMeta:  Map stage → meta   (delivered flag)
 * typeMeta:   Map task_type → meta (video / post flags)
 * names:      { employees: Map(id → name), clients: Map(id → name) }
 * filter:     { client_id?, department? }
 */
export function buildReport({ tasks, revisions, period, stageMeta, typeMeta, names, filter = {} }) {
  const range = periodRange(period)
  const keep = (t) => (!filter.client_id || t.client_id === filter.client_id) && (!filter.department || t.department === filter.department)
  const scoped = tasks.filter(keep)
  const byId = new Map(scoped.map((t) => [t.id, t]))

  const kindOf = (type) => (typeMeta.get(type)?.video ? 'video' : typeMeta.get(type)?.post ? 'post' : 'other')
  const deliveredDay = (t) => (t.delivered_at ? localDay(t.delivered_at) : (stageMeta.get(t.stage)?.delivered ? localDay(t.updated_at) : null))

  const delivered = scoped.map((t) => ({ t, day: deliveredDay(t) })).filter((x) => inRange(x.day, range))
  const bounces = revisions.filter((r) => byId.has(r.task_id)).map((r) => ({ r, t: byId.get(r.task_id), day: localDay(r.created_at) }))
    .filter((x) => inRange(x.day, range))

  const blank = () => ({ delivered: 0, posts: 0, videos: 0, other: 0, internal: 0, client: 0 })
  const tally = new Map()
  const bump = (map, key, label, patch) => {
    if (key === null || key === undefined) return
    const row = map.get(key) || { key, label, ...blank() }
    for (const [k, v] of Object.entries(patch)) row[k] += v
    map.set(key, row)
  }
  const byType = new Map(), byClient = new Map(), byDept = new Map(), byPerson = new Map()
  const totals = { ...blank(), bounces: 0, bounceRate: null, firstTimeRight: 0, firstTimeRightPct: null }

  for (const { t } of delivered) {
    const kind = kindOf(t.task_type)
    const add = { delivered: 1, [kind === 'video' ? 'videos' : kind === 'post' ? 'posts' : 'other']: 1 }
    totals.delivered += 1; totals[Object.keys(add)[1]] += 1
    if (!(t.rev_internal > 0) && !(t.rev_client > 0)) totals.firstTimeRight += 1
    bump(byType, t.task_type || '—', t.task_type || 'No type', add)
    bump(byClient, t.client_id, names.clients.get(String(t.client_id)) || '(deleted client)', add)
    bump(byDept, t.department || '—', t.department || 'No department', add)
    for (const id of t.assigned_to || []) bump(byPerson, id, names.employees.get(String(id)) || '(removed)', add)
    tally.set(t.id, true)
  }
  for (const { r, t } of bounces) {
    const field = r.bounce_type === 'client' ? 'client' : 'internal'
    totals[field] += 1; totals.bounces += 1
    const add = { [field]: 1 }
    bump(byType, t.task_type || '—', t.task_type || 'No type', add)
    bump(byClient, t.client_id, names.clients.get(String(t.client_id)) || '(deleted client)', add)
    bump(byDept, t.department || '—', t.department || 'No department', add)
    for (const id of t.assigned_to || []) bump(byPerson, id, names.employees.get(String(id)) || '(removed)', add)
  }
  if (totals.delivered) {
    totals.bounceRate = totals.bounces / totals.delivered
    totals.firstTimeRightPct = totals.firstTimeRight / totals.delivered
  }

  const series = range.buckets.map((b) => ({ key: b.key, label: b.label, delivered: 0, internal: 0, client: 0 }))
  const at = (day) => series[range.buckets.findIndex((b) => day >= b.start && day < b.end)]
  for (const { day } of delivered) { const s = at(day); if (s) s.delivered += 1 }
  for (const { r, day } of bounces) { const s = at(day); if (s) s[r.bounce_type === 'client' ? 'client' : 'internal'] += 1 }

  const sortRows = (m) => [...m.values()].sort((a, b) => (b.delivered - a.delivered) || ((b.internal + b.client) - (a.internal + a.client)) || String(a.label).localeCompare(String(b.label)))
  return {
    range, totals, series,
    byType: sortRows(byType), byClient: sortRows(byClient), byDepartment: sortRows(byDept), byPerson: sortRows(byPerson),
    deliveries: delivered.sort((a, b) => b.day.localeCompare(a.day)).map(({ t, day }) => ({ ...t, day, kind: kindOf(t.task_type) })),
    bounceLog: bounces.sort((a, b) => b.day.localeCompare(a.day)).map(({ r, t, day }) => ({ ...r, day, task: t })),
  }
}

/** RFC-4180 CSV text. columns = [{ header, get(row) }] */
export function toCsv(rows, columns) {
  const cell = (v) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  return [columns.map((c) => cell(c.header)).join(','), ...rows.map((r) => columns.map((c) => cell(c.get(r))).join(','))].join('\r\n')
}

/** True when this period delivered more than any other period of the same kind that has deliveries (needs history to beat). */
export function isRecordPeriod(args, period, minDelivered = 3) {
  const here = buildReport({ ...args, period }).totals.delivered
  if (here < minDelivered) return false
  const keyOf = (p) => (p.kind === 'year' ? String(p.year) : `${p.year}-${String(p.month).padStart(2, '0')}`)
  const keys = new Set()
  for (const t of args.tasks) { const d = localDay(t.delivered_at); if (d) keys.add(period.kind === 'year' ? d.slice(0, 4) : d.slice(0, 7)) }
  let best = 0
  for (const k of keys) {
    if (k === keyOf(period)) continue
    const [y, m] = k.split('-').map(Number)
    best = Math.max(best, buildReport({ ...args, period: period.kind === 'year' ? { kind: 'year', year: y } : { kind: 'month', year: y, month: m } }).totals.delivered)
  }
  return best > 0 && here > best
}
