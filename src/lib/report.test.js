// Reports bucket by the viewer's local day. The fixtures below are written in Tbilisi time (+04:00),
// so pin the zone: the tests then pass on any machine.
process.env.TZ = 'Asia/Tbilisi'
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildReport, currentPeriod, shiftPeriod, periodRange, periodLabel, localDay, toCsv, isRecordPeriod } from './report.js'

const stageMeta = new Map([['Delivered', { delivered: true }], ['Archive', { delivered: true }], ['Editing', {}]])
const typeMeta = new Map([['Video', { video: true }], ['Reel', { video: true }], ['Post/Design', { post: true }], ['Story', { post: true }], ['Copy', {}]])
const names = { employees: new Map([['e1', 'Giorgi'], ['e2', 'Tatia']]), clients: new Map([['c1', 'ESB'], ['c2', 'Domenebi']]) }
const T = (id, o) => ({ id, client_id: 'c1', department: 'Production', task_type: 'Video', assigned_to: ['e1'], stage: 'Delivered', rev_internal: 0, rev_client: 0, updated_at: '2026-11-20T10:00:00Z', ...o })
const run = (tasks, revisions, period, filter) => buildReport({ tasks, revisions, period, stageMeta, typeMeta, names, filter })

const tasks = [
  T('a', { delivered_at: '2026-11-05T09:00:00+04:00' }),                                              // Nov video, first time right
  T('b', { delivered_at: '2026-11-18T12:00:00+04:00', task_type: 'Post/Design', department: 'Design', assigned_to: ['e2'], rev_internal: 1 }),
  T('c', { delivered_at: '2026-11-30T23:30:00+04:00', task_type: 'Story', client_id: 'c2', department: 'Design', assigned_to: ['e2', 'e1'] }),
  T('d', { delivered_at: '2026-10-31T10:00:00+04:00', task_type: 'Reel' }),                           // Oct
  T('e', { delivered_at: null, stage: 'Editing' }),                                                     // not delivered
  T('f', { delivered_at: null, stage: 'Delivered', updated_at: '2026-11-12T08:00:00+04:00', task_type: 'Copy' }), // legacy: stage flagged, no stamp
]
const revisions = [
  { id: 1, task_id: 'b', bounce_type: 'internal', created_at: '2026-11-10T10:00:00+04:00' },
  { id: 2, task_id: 'b', bounce_type: 'client', created_at: '2026-11-12T10:00:00+04:00' },
  { id: 3, task_id: 'e', bounce_type: 'internal', created_at: '2026-11-15T10:00:00+04:00' },          // bounce on a task still in progress
  { id: 4, task_id: 'a', bounce_type: 'internal', created_at: '2026-10-20T10:00:00+04:00' },          // October
  { id: 5, task_id: 'gone', bounce_type: 'internal', created_at: '2026-11-15T10:00:00+04:00' },       // task no longer exists
]

test('periods: labels, shifting across year ends, ranges', () => {
  assert.equal(periodLabel({ kind: 'month', year: 2026, month: 11 }), 'November 2026')
  assert.deepEqual(shiftPeriod({ kind: 'month', year: 2026, month: 12 }, 1), { kind: 'month', year: 2027, month: 1 })
  assert.deepEqual(shiftPeriod({ kind: 'month', year: 2026, month: 1 }, -1), { kind: 'month', year: 2025, month: 12 })
  assert.deepEqual(shiftPeriod({ kind: 'year', year: 2026 }, -1), { kind: 'year', year: 2025 })
  assert.deepEqual(currentPeriod('month', '2026-11-30'), { kind: 'month', year: 2026, month: 11 })
  const feb = periodRange({ kind: 'month', year: 2028, month: 2 })
  assert.equal(feb.buckets.length, 29); assert.equal(feb.end, '2028-03-01')
  assert.equal(periodRange({ kind: 'year', year: 2026 }).buckets.length, 12)
})

test('month: delivered counts, posts vs videos, bounces by type', () => {
  const r = run(tasks, revisions, { kind: 'month', year: 2026, month: 11 })
  assert.equal(r.totals.delivered, 4)                    // a, b, c, f (legacy fallback) — not d (Oct) or e
  assert.equal(r.totals.videos, 1); assert.equal(r.totals.posts, 2); assert.equal(r.totals.other, 1)
  assert.equal(r.totals.internal, 2); assert.equal(r.totals.client, 1); assert.equal(r.totals.bounces, 3)   // 1,2,3 — not Oct, not orphan
  assert.equal(r.totals.bounceRate, 3 / 4)
  assert.equal(r.totals.firstTimeRight, 3)               // everything except b
  assert.equal(r.totals.firstTimeRightPct, 3 / 4)
})

test('month: a task delivered at 23:30 on the 30th lands on the 30th, and the series adds up', () => {
  const r = run(tasks, revisions, { kind: 'month', year: 2026, month: 11 })
  assert.equal(r.series.length, 30)
  assert.equal(r.series[29].delivered, 1)
  assert.equal(r.series.reduce((n, s) => n + s.delivered, 0), r.totals.delivered)
  assert.equal(r.series.reduce((n, s) => n + s.internal + s.client, 0), r.totals.bounces)
})

test('month: breakdowns by client, department, type and person', () => {
  const r = run(tasks, revisions, { kind: 'month', year: 2026, month: 11 })
  const esb = r.byClient.find((x) => x.label === 'ESB'), dom = r.byClient.find((x) => x.label === 'Domenebi')
  assert.deepEqual([esb.delivered, esb.internal, esb.client], [3, 2, 1]); assert.deepEqual([dom.delivered, dom.internal, dom.client], [1, 0, 0])
  assert.equal(r.byDepartment.find((x) => x.label === 'Design').delivered, 2)
  assert.equal(r.byType.find((x) => x.label === 'Post/Design').client, 1)
  const gio = r.byPerson.find((x) => x.label === 'Giorgi'), tat = r.byPerson.find((x) => x.label === 'Tatia')
  assert.equal(gio.delivered, 3); assert.equal(tat.delivered, 2)        // c is credited to both assignees
  assert.equal(r.byClient[0].label, 'ESB')                              // sorted by delivered
  assert.equal(r.deliveries.length, 4); assert.equal(r.deliveries[0].day, '2026-11-30')
  assert.equal(r.bounceLog.length, 3)
})

test('year view covers all months; October shows its own numbers', () => {
  const y = run(tasks, revisions, { kind: 'year', year: 2026 })
  assert.equal(y.totals.delivered, 5); assert.equal(y.totals.bounces, 4)
  assert.equal(y.series.length, 12); assert.equal(y.series[9].delivered, 1); assert.equal(y.series[10].delivered, 4)
  const oct = run(tasks, revisions, { kind: 'month', year: 2026, month: 10 })
  assert.equal(oct.totals.delivered, 1); assert.equal(oct.totals.videos, 1); assert.equal(oct.totals.internal, 1)
})

test('filters by client and department apply to deliveries AND bounces', () => {
  const r = run(tasks, revisions, { kind: 'month', year: 2026, month: 11 }, { department: 'Design' })
  assert.equal(r.totals.delivered, 2); assert.equal(r.totals.bounces, 2)
  const c = run(tasks, revisions, { kind: 'month', year: 2026, month: 11 }, { client_id: 'c2' })
  assert.equal(c.totals.delivered, 1); assert.equal(c.totals.bounces, 0)
})

test('empty period has no division by zero', () => {
  const r = run(tasks, revisions, { kind: 'month', year: 2025, month: 1 })
  assert.equal(r.totals.delivered, 0); assert.equal(r.totals.bounceRate, null); assert.equal(r.totals.firstTimeRightPct, null)
})

test('localDay and CSV escaping', () => {
  assert.equal(localDay('2026-11-05'), '2026-11-05'); assert.equal(localDay(null), null)
  const csv = toCsv([{ a: 'x,y', b: 'say "hi"', c: null }], [{ header: 'A', get: (r) => r.a }, { header: 'B', get: (r) => r.b }, { header: 'C', get: (r) => r.c }])
  assert.equal(csv, 'A,B,C\r\n"x,y","say ""hi""",')
})

test('record period: beats every other period, needs history, needs a minimum', () => {
  const mk = (n, day) => Array.from({ length: n }, (_, i) => T(`${day}-${i}`, { delivered_at: `${day}T10:00:00+04:00` }))
  const args = (tasks) => ({ tasks, revisions: [], stageMeta, typeMeta, names })
  const nov = { kind: 'month', year: 2026, month: 11 }, oct = { kind: 'month', year: 2026, month: 10 }
  assert.equal(isRecordPeriod(args([...mk(5, '2026-10-10'), ...mk(6, '2026-11-10')]), nov), true)
  assert.equal(isRecordPeriod(args([...mk(5, '2026-10-10'), ...mk(6, '2026-11-10')]), oct), false)
  assert.equal(isRecordPeriod(args([...mk(5, '2026-10-10'), ...mk(5, '2026-11-10')]), nov), false, 'a tie is not a record')
  assert.equal(isRecordPeriod(args(mk(8, '2026-11-10')), nov), false, 'the very first month has nothing to beat')
  assert.equal(isRecordPeriod(args([...mk(1, '2026-10-10'), ...mk(2, '2026-11-10')]), nov), false, 'too small to celebrate')
  assert.equal(isRecordPeriod(args([...mk(5, '2025-12-10'), ...mk(9, '2026-02-10')]), { kind: 'year', year: 2026 }), true)
})
