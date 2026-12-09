import { useMemo, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { addDays } from '../lib/filters'
import { layoutWeek, weekLabel, weekStart } from '../lib/week'
import { PropertyValue } from './Property'

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DATE_KEYS = [['internal_deadline', 'Internal deadline'], ['deadline', 'Client deadline']]

function WeekCard({ row, propMap, showWho, onOpen, onDragStart }) {
  const show = ['stage', 'priority', 'client_id', ...(showWho ? ['assigned_to'] : [])].map((k) => propMap[k]).filter(Boolean)
  return (
    <div className={`kcard wcard${row._complete ? ' complete' : ''}`} data-row-id={row.id} draggable tabIndex={0} role="button"
      onDragStart={(e) => onDragStart(e, row.id)} onClick={() => onOpen(row)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(row) } }}>
      <div className="kcard-title">{row.title || 'Untitled'}</div>
      <div className="kcard-props">
        {show.map((p) => {
          const v = row[p.key]
          if (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length)) return null
          return <div className="kcard-prop" key={p.key}><PropertyValue prop={p} row={row} /></div>
        })}
      </div>
    </div>
  )
}

/**
 * Weekly tasks: one person's tasks over Monday → Sunday. Everyone opens it on their own tasks; the developer can pick any
 * colleague or everyone. Drag a card to another day to move its deadline.
 */
export default function WeekView({ rows, propMap, today, meId, employees, canPick, onOpen, onCreate, onMoveDay }) {
  const [start, setStart] = useState(() => weekStart(today))
  const [who, setWho] = useState(meId || 'all')
  const [dateKey, setDateKey] = useState('internal_deadline')
  const [over, setOver] = useState(null)
  const drag = useRef(null)
  const personId = canPick ? (who === 'all' ? null : who) : meId
  const lay = useMemo(() => layoutWeek(rows, { start, personId, dateKey }), [rows, start, personId, dateKey])
  const total = lay.days.reduce((n, d) => n + d.rows.length, 0)
  const thisWeek = start === weekStart(today)
  const person = employees.find((e) => e.id === personId)
  const dateLabel = DATE_KEYS.find(([k]) => k === dateKey)[1].toLowerCase()
  const dayNum = (d) => Number(d.slice(8, 10))

  const drop = (e, date) => {
    e.preventDefault(); setOver(null)
    const id = drag.current; drag.current = null
    const row = rows.find((r) => r.id === id)
    if (row && String(row[dateKey] || '').slice(0, 10) !== date) onMoveDay(row, dateKey, date)
  }

  return (
    <section className="week" aria-label="Weekly tasks">
      <div className="week-bar">
        <div className="week-nav" role="group" aria-label="Week">
          <button className="icon-btn" aria-label="Previous week" onClick={() => setStart(addDays(start, -7))}><ChevronLeft size={16} /></button>
          <strong className="week-range" aria-live="polite">{weekLabel(start)}</strong>
          <button className="icon-btn" aria-label="Next week" onClick={() => setStart(addDays(start, 7))}><ChevronRight size={16} /></button>
          <button className="btn btn-ghost sm" disabled={thisWeek} onClick={() => setStart(weekStart(today))}><CalendarDays size={13} /> This week</button>
        </div>
        {canPick ? (
          <label className="week-who">Person
            <select value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="all">Everyone</option>
              {employees.filter((e) => e.active !== false).map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}
            </select></label>)
          : <span className="week-who-static">{person ? `${person.full_name}'s week` : 'My week'}</span>}
        <div className="seg" role="group" aria-label="Place tasks by">
          {DATE_KEYS.map(([k, label]) => <button key={k} className={dateKey === k ? 'on' : ''} aria-pressed={dateKey === k} onClick={() => setDateKey(k)}>{label}</button>)}
        </div>
        <span className="count-note">{total} {total === 1 ? 'task' : 'tasks'} this week</span>
      </div>

      {lay.earlier.length > 0 && (
        <div className="week-earlier">
          <div className="week-earlier-head"><strong>Earlier, still open</strong><span className="count-note">{lay.earlier.length}</span></div>
          <div className="week-earlier-cards">
            {lay.earlier.map((r) => <WeekCard key={r.id} row={r} propMap={propMap} showWho={!personId} onOpen={onOpen} onDragStart={(e, id) => { drag.current = id; e.dataTransfer.setData('text/plain', 'card') }} />)}
          </div>
        </div>)}

      <div className="week-grid">
        {lay.days.map((d, i) => (
          <div key={d.date} data-date={d.date} className={`wday${d.date === today ? ' today' : ''}${i > 4 ? ' weekend' : ''}${over === d.date ? ' drag-over' : ''}`}
            onDragOver={(e) => { if (drag.current) { e.preventDefault(); setOver(d.date) } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null) }}
            onDrop={(e) => drop(e, d.date)}>
            <div className="wday-head">
              <span className="wday-dow">{DOW[i]}</span><span className="wday-num">{dayNum(d.date)}</span>
              {d.date === today && <span className="wday-today">Today</span>}
              <span className="count-note">{d.rows.length || ''}</span>
            </div>
            <div className="wday-cards">
              {d.rows.map((r) => <WeekCard key={r.id} row={r} propMap={propMap} showWho={!personId} onOpen={onOpen} onDragStart={(e, id) => { drag.current = id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'card') }} />)}
              {d.rows.length === 0 && <div className="wday-empty">Nothing due</div>}
              <button className="kcol-add" onClick={() => onCreate({ [dateKey]: d.date, ...(personId ? { assigned_to: [personId] } : {}) })}><Plus size={13} /> New</button>
            </div>
          </div>))}
      </div>

      {lay.undated.length > 0 && (
        <div className="week-earlier undated">
          <div className="week-earlier-head"><strong>No {dateLabel}</strong><span className="count-note">{lay.undated.length}</span></div>
          <div className="week-earlier-cards">
            {lay.undated.map((r) => <WeekCard key={r.id} row={r} propMap={propMap} showWho={!personId} onOpen={onOpen} onDragStart={(e, id) => { drag.current = id; e.dataTransfer.setData('text/plain', 'card') }} />)}
          </div>
        </div>)}
    </section>
  )
}
