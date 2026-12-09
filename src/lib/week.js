// Weekly view maths — pure functions (tested in week.test.js). Weeks run Monday → Sunday.
import { addDays } from './filters.js'

/** Monday of the week that contains `dateStr` (YYYY-MM-DD). */
export function weekStart(dateStr) {
  const dow = (new Date(dateStr + 'T00:00:00').getDay() + 6) % 7      // Mon = 0 … Sun = 6
  return addDays(dateStr, -dow)
}
export const weekDays = (start) => Array.from({ length: 7 }, (_, i) => addDays(start, i))

/** ISO-style label: "7 – 13 Dec 2026" / "28 Dec – 3 Jan 2027". */
export function weekLabel(start) {
  const a = new Date(start + 'T00:00:00'), b = new Date(addDays(start, 6) + 'T00:00:00')
  const mo = (d) => d.toLocaleString('en-GB', { month: 'short' })
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()} – ${b.getDate()} ${mo(b)} ${b.getFullYear()}`
    : `${a.getDate()} ${mo(a)} – ${b.getDate()} ${mo(b)} ${b.getFullYear()}`
}

/**
 * Lay a person's tasks out over one week.
 * `dateKey` is the task field that decides the day. `personId` null = everyone's tasks.
 * Returns { days: [{ date, rows }], earlier, undated } — `earlier` = still-open tasks due before this week.
 */
export function layoutWeek(tasks, { start, personId = null, dateKey = 'internal_deadline' }) {
  const days = weekDays(start)
  const byDay = new Map(days.map((d) => [d, []]))
  const earlier = [], undated = []
  for (const t of tasks) {
    if (personId && !(t.assigned_to || []).some((id) => String(id) === String(personId))) continue
    const d = t[dateKey] ? String(t[dateKey]).slice(0, 10) : null
    if (!d) { if (!t._complete) undated.push(t); continue }
    if (byDay.has(d)) byDay.get(d).push(t)
    else if (d < start && !t._complete) earlier.push(t)
  }
  const order = (a, b) => (a._complete - b._complete) || String(a.priority || 'z').localeCompare(String(b.priority || 'z')) || String(a.title).localeCompare(String(b.title))
  for (const rows of byDay.values()) rows.sort(order)
  earlier.sort((a, b) => String(a[dateKey]).localeCompare(String(b[dateKey])))
  return { days: days.map((date) => ({ date, rows: byDay.get(date) })), earlier, undated }
}
