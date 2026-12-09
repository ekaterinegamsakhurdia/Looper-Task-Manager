import test from 'node:test'
import assert from 'node:assert/strict'
import { layoutWeek, weekDays, weekLabel, weekStart } from './week.js'
import { addDays } from './filters.js'

test('weeks start on Monday, whatever day you pass in', () => {
  assert.equal(weekStart('2026-12-09'), '2026-12-07')   // Wednesday
  assert.equal(weekStart('2026-12-07'), '2026-12-07')   // Monday
  assert.equal(weekStart('2026-12-13'), '2026-12-07')   // Sunday
  assert.equal(addDays(weekStart('2026-12-09'), 7), '2026-12-14')
})
test('a week has seven days and a readable label', () => {
  assert.equal(weekDays('2026-12-07').length, 7)
  assert.equal(weekDays('2026-12-07')[6], '2026-12-13')
  assert.equal(weekLabel('2026-12-07'), '7 – 13 Dec 2026')
  assert.equal(weekLabel('2026-12-28'), '28 Dec – 3 Jan 2027')
})
const T = (id, who, d, extra = {}) => ({ id, title: id, assigned_to: who, internal_deadline: d, deadline: null, priority: 'P2', _complete: false, ...extra })
test("each person's tasks land on their day and others' stay out", () => {
  const tasks = [T('a', ['1'], '2026-12-08'), T('b', ['2'], '2026-12-08'), T('c', ['1', '2'], '2026-12-13'), T('d', ['1'], '2026-12-20')]
  const r = layoutWeek(tasks, { start: '2026-12-07', personId: '1' })
  assert.deepEqual(r.days[1].rows.map((t) => t.id), ['a'])
  assert.deepEqual(r.days[6].rows.map((t) => t.id), ['c'])
  assert.equal(r.days.flatMap((d) => d.rows).length, 2)
  assert.equal(layoutWeek(tasks, { start: '2026-12-07', personId: null }).days[1].rows.length, 2)
})
test('still-open earlier tasks and undated ones are collected, finished ones are not', () => {
  const tasks = [T('old', ['1'], '2026-12-01'), T('oldDone', ['1'], '2026-12-01', { _complete: true }), T('none', ['1'], null), T('noneDone', ['1'], null, { _complete: true })]
  const r = layoutWeek(tasks, { start: '2026-12-07', personId: '1' })
  assert.deepEqual(r.earlier.map((t) => t.id), ['old'])
  assert.deepEqual(r.undated.map((t) => t.id), ['none'])
})
test('can lay out by the client deadline instead', () => {
  const tasks = [{ ...T('x', ['1'], '2026-12-01'), deadline: '2026-12-10' }]
  assert.equal(layoutWeek(tasks, { start: '2026-12-07', personId: '1', dateKey: 'deadline' }).days[3].rows.length, 1)
})
