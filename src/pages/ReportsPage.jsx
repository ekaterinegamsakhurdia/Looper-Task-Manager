import { useEffect, useMemo, useState } from 'react'
import { morph } from '../lib/morph'
import { ChevronLeft, ChevronRight, Download, Lock } from 'lucide-react'
import { useData } from '../context/DataContext'
import { buildReport, currentPeriod, isRecordPeriod, periodLabel, shiftPeriod, toCsv } from '../lib/report'
import { Avatar, Tag } from '../components/ui'
import { fmtDate } from '../components/Property'
import RecordDrawer from '../components/RecordDrawer'
import { DitherBackdrop } from '../components/Dither'
import MiniLoop from '../components/MiniLoop'
import { emitFx } from '../lib/dither'

const pct = (x) => (x === null ? '—' : `${Math.round(x * 100)}%`)
const ratio = (x) => (x === null ? '—' : x.toFixed(2))

function Delta({ now, before, label, invert = false }) {
  if (before === undefined) return null
  const d = now - before
  if (d === 0) return <span className="kpi-sub">same as {label}</span>
  const good = invert ? d < 0 : d > 0
  return <span className={`kpi-sub ${good ? 'good' : 'bad'}`}>{d > 0 ? '▲' : '▼'} {Math.abs(d)} vs {label}</span>
}

function Kpi({ label, value, sub, tone }) {
  return (
    <div className={`kpi${tone ? ` ${tone}` : ''}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-foot">{sub}</div>
    </div>
  )
}

/** Grouped bars: deliveries, internal bounces, client bounces per day (month) or per month (year). */
function Chart({ series, kind }) {
  const W = 980, H = 230, L = 34, B = 24, T = 10
  const max = Math.max(4, ...series.map((s) => Math.max(s.delivered, s.internal, s.client)))
  const top = Math.ceil(max / 4) * 4
  const iw = W - L - 6, ih = H - T - B
  const slot = iw / series.length, bw = Math.min(14, (slot - 6) / 3)
  const y = (v) => T + ih - (v / top) * ih
  const ticks = [0, 1, 2, 3, 4].map((i) => (top / 4) * i)
  const labelEvery = kind === 'year' ? 1 : (series.length > 20 ? 2 : 1)
  const sum = series.reduce((n, s) => n + s.delivered, 0)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Deliveries and bounces, ${sum} delivered in total`} preserveAspectRatio="xMidYMid meet">
      {ticks.map((t) => (
        <g key={t}><line x1={L} x2={W - 6} y1={y(t)} y2={y(t)} className="grid" /><text x={L - 6} y={y(t) + 4} textAnchor="end" className="axis">{t}</text></g>))}
      {series.map((s, i) => {
        const x0 = L + i * slot + (slot - bw * 3 - 4) / 2
        const bar = (v, k, cls) => v > 0 && <rect x={x0 + k * (bw + 2)} y={y(v)} width={bw} height={y(0) - y(v)} rx="2" className={cls}><title>{`${s.label}: ${v}`}</title></rect>
        return (
          <g key={s.key}>
            {bar(s.delivered, 0, 'bar-delivered')}{bar(s.internal, 1, 'bar-internal')}{bar(s.client, 2, 'bar-client')}
            <rect x={L + i * slot} y={T} width={slot} height={ih} className="hit"><title>{`${s.label} — delivered ${s.delivered}, internal bounces ${s.internal}, client bounces ${s.client}`}</title></rect>
            {i % labelEvery === 0 && <text x={L + i * slot + slot / 2} y={H - 6} textAnchor="middle" className="axis">{s.label}</text>}
          </g>)
      })}
    </svg>
  )
}

function Breakdown({ title, rows, label, total }) {
  const max = Math.max(1, ...rows.map((r) => r.delivered))
  return (
    <section className="card rcard">
      <h3>{title}</h3>
      <table className="rtable">
        <thead><tr><th>{label}</th><th className="num">Delivered</th><th className="num">Posts</th><th className="num">Videos</th><th className="num">Internal</th><th className="num">Client</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td><span className="bar-cell"><span className="bar-fill" style={{ width: `${(r.delivered / max) * 100}%` }} /><span className="bar-text">{r.label}</span></span></td>
              <td className="num strong">{r.delivered}</td><td className="num">{r.posts}</td><td className="num">{r.videos}</td>
              <td className="num warn-text">{r.internal || '·'}</td><td className="num bad-text">{r.client || '·'}</td>
            </tr>))}
          {rows.length === 0 && <tr><td colSpan={6} className="muted-note">Nothing in this period.</td></tr>}
        </tbody>
        {rows.length > 0 && (
          <tfoot><tr><td>Total</td><td className="num strong">{total.delivered}</td><td className="num">{total.posts}</td><td className="num">{total.videos}</td>
            <td className="num warn-text">{total.internal}</td><td className="num bad-text">{total.client}</td></tr></tfoot>)}
      </table>
    </section>
  )
}

const download = (name, text) => {
  const url = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function ReportsPage() {
  const { db, rows, maps, today, getOptions, canViewReports, me, optionMeta } = useData()
  const [period, setPeriodRaw] = useState(() => currentPeriod('month', today))
  const setPeriod = (p) => morph(() => setPeriodRaw(p))
  const [clientId, setClientId] = useState('')
  const [department, setDepartment] = useState('')
  const [list, setList] = useState('deliveries')
  const [openId, setOpenId] = useState(null)

  const stageMeta = useMemo(() => new Map(getOptions('stage', { includeArchived: true }).map((o) => [o.value, o.meta])), [getOptions])
  const typeMeta = useMemo(() => new Map(getOptions('task_type', { includeArchived: true }).map((o) => [o.value, o.meta])), [getOptions])
  const filter = useMemo(() => ({ client_id: clientId || undefined, department: department || undefined }), [clientId, department])
  const args = { tasks: db.tasks, revisions: db.revision_log, stageMeta, typeMeta, names: maps, filter }
  const report = useMemo(() => buildReport({ ...args, period }), [db.tasks, db.revision_log, stageMeta, typeMeta, maps, filter, period]) // eslint-disable-line react-hooks/exhaustive-deps
  const prevPeriod = useMemo(() => shiftPeriod(period, -1), [period])
  const prev = useMemo(() => buildReport({ ...args, period: prevPeriod }), [db.tasks, db.revision_log, stageMeta, typeMeta, maps, filter, prevPeriod]) // eslint-disable-line react-hooks/exhaustive-deps

  // A record month: the Delivered number bursts the first time it is shown in this session.
  const isRecord = useMemo(() => !clientId && !department && isRecordPeriod({ tasks: db.tasks, revisions: db.revision_log, stageMeta, typeMeta, names: maps }, period),
    [db.tasks, db.revision_log, stageMeta, typeMeta, maps, clientId, department, period])
  const recordKey = `looper:record:${periodLabel(period)}`
  useEffect(() => {
    if (!isRecord || !canViewReports) return undefined
    const t = setTimeout(() => {
      try { if (sessionStorage.getItem(recordKey)) return; sessionStorage.setItem(recordKey, '1') } catch { /* ignore */ }
      emitFx('record')
    }, 450)
    return () => clearTimeout(t)
  }, [isRecord, recordKey, canViewReports])

  if (!canViewReports) {
    return (
      <div className="center-card"><Lock size={28} />
        <h2>Reports are for delivery managers</h2>
        <p className="muted-note">{me ? `${me.full_name} (${me.role || 'no role'}) does not have access.` : 'Pick who you are under “Viewing as”, or sign in.'} A developer can give a role access in Customize → Options → Team roles.</p>
      </div>)
  }

  const t = report.totals
  const thisPeriod = currentPeriod(period.kind, today)
  const isCurrent = period.kind === thisPeriod.kind && period.year === thisPeriod.year && period.month === thisPeriod.month
  const prevLabel = periodLabel(prevPeriod)
  const dept = getOptions('department')
  const clientsSorted = [...rows.clients].sort((a, b) => a.name.localeCompare(b.name))
  const openTask = openId ? rows.tasks.find((x) => x.id === openId) : null

  const exportSummary = () => download(`delivery-summary-${periodLabel(period).replace(' ', '-')}.csv`, toCsv(report.byClient,
    [{ header: 'Client', get: (r) => r.label }, { header: 'Delivered', get: (r) => r.delivered }, { header: 'Posts', get: (r) => r.posts },
      { header: 'Videos', get: (r) => r.videos }, { header: 'Other', get: (r) => r.other }, { header: 'Internal bounces', get: (r) => r.internal }, { header: 'Client bounces', get: (r) => r.client }]))
  const exportDeliveries = () => download(`deliveries-${periodLabel(period).replace(' ', '-')}.csv`, toCsv(report.deliveries,
    [{ header: 'Delivered on', get: (r) => r.day }, { header: 'Task', get: (r) => r.title }, { header: 'Client', get: (r) => maps.clients.get(String(r.client_id)) },
      { header: 'Type', get: (r) => r.task_type }, { header: 'Department', get: (r) => r.department },
      { header: 'Assignees', get: (r) => (r.assigned_to || []).map((id) => maps.employees.get(String(id))).join('; ') },
      { header: 'Internal revisions', get: (r) => r.rev_internal }, { header: 'Client revisions', get: (r) => r.rev_client },
      { header: 'Ad campaign', get: (r) => (r.campaign_id == null ? '' : maps.campaigns.get(String(r.campaign_id))) }]))

  return (
    <div className="reports-page">
      <div className="page-header dithered">
        <DitherBackdrop />
        <div>
          <div className="page-title">Reports</div>
          <div className="page-subtitle">What was delivered and how often it bounced · {periodLabel(period)}</div>
        </div>
        <div className="row-gap">
          <MiniLoop className="header-mark" width={132} height={62} />
          <button className="btn btn-ghost" onClick={exportSummary}><Download size={14} /> Summary CSV</button>
          <button className="btn btn-ghost" onClick={exportDeliveries}><Download size={14} /> Deliveries CSV</button>
        </div>
      </div>

      <div className="report-controls">
        <div className="seg">
          <button className={period.kind === 'month' ? 'on' : ''} onClick={() => setPeriod(currentPeriod('month', today))}>Monthly</button>
          <button className={period.kind === 'year' ? 'on' : ''} onClick={() => setPeriod(currentPeriod('year', today))}>Yearly</button>
        </div>
        <div className="period-nav">
          <button className="icon-btn" aria-label="Previous period" onClick={() => setPeriod(shiftPeriod(period, -1))}><ChevronLeft size={16} /></button>
          <strong className="period-label" aria-live="polite">{periodLabel(period)}</strong>
          <button className="icon-btn" aria-label="Next period" onClick={() => setPeriod(shiftPeriod(period, 1))}><ChevronRight size={16} /></button>
          {!isCurrent && <button className="link-btn" onClick={() => setPeriod(thisPeriod)}>{period.kind === 'year' ? 'This year' : 'This month'}</button>}
        </div>
        <select className="mini-select" aria-label="Client" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="">All clients</option>{clientsSorted.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="mini-select" aria-label="Department" value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All departments</option>{dept.map((d) => <option key={d.value} value={d.value}>{d.value}</option>)}
        </select>
      </div>

      <div className="report-kpis" role="list">
        <Kpi label="Delivered" value={t.delivered} tone="primary" sub={<><Delta now={t.delivered} before={prev.totals.delivered} label={prevLabel} />{isRecord && <span className="kpi-sub record">★ Record — most delivered in any {period.kind}</span>}</>} />
        <Kpi label="Posts" value={t.posts} sub={<span className="kpi-sub">designs, stories…</span>} />
        <Kpi label="Videos" value={t.videos} sub={<span className="kpi-sub">videos, reels…</span>} />
        <Kpi label="Internal bounces" value={t.internal} tone="warn" sub={<Delta now={t.internal} before={prev.totals.internal} label={prevLabel} invert />} />
        <Kpi label="Client bounces" value={t.client} tone="bad" sub={<Delta now={t.client} before={prev.totals.client} label={prevLabel} invert />} />
        <Kpi label="Right first time" value={pct(t.firstTimeRightPct)} sub={<span className="kpi-sub">{ratio(t.bounceRate)} bounces per delivery</span>} />
      </div>

      <section className="card rcard chart-card">
        <div className="chart-head">
          <h3>{period.kind === 'year' ? 'Month by month' : 'Day by day'}</h3>
          <div className="legend"><span><i className="sw delivered" />Delivered</span><span><i className="sw internal" />Internal bounces</span><span><i className="sw client" />Client bounces</span></div>
        </div>
        <Chart series={report.series} kind={period.kind} />
      </section>

      <div className="report-grid">
        <Breakdown title="By client" label="Client" rows={report.byClient} total={t} />
        <Breakdown title="By task type" label="Type" rows={report.byType} total={t} />
        <Breakdown title="By department" label="Department" rows={report.byDepartment} total={t} />
        <Breakdown title="By team member" label="Person" rows={report.byPerson} total={t} />
      </div>
      <p className="muted-note">Bounces are counted on the day they were logged. Team-member rows credit every assignee, so they add up to more than the total.</p>

      <section className="card rcard">
        <div className="chart-head">
          <div className="seg">
            <button className={list === 'deliveries' ? 'on' : ''} onClick={() => setList('deliveries')}>Deliveries ({report.deliveries.length})</button>
            <button className={list === 'bounces' ? 'on' : ''} onClick={() => setList('bounces')}>Bounces ({report.bounceLog.length})</button>
          </div>
        </div>
        {list === 'deliveries' ? (
          <table className="rtable clickable">
            <thead><tr><th>Delivered</th><th>Task</th><th>Client</th><th>Type</th><th>Department</th><th>Team</th><th className="num">Revisions</th></tr></thead>
            <tbody>
              {report.deliveries.slice(0, 200).map((d) => (
                <tr key={d.id} onClick={() => setOpenId(d.id)}>
                  <td className="mono">{fmtDate(d.day)}</td><td className="strong">{d.title}</td><td>{maps.clients.get(String(d.client_id))}</td>
                  <td>{d.task_type && <Tag label={d.task_type} color={optionMeta('task_type', d.task_type)?.color || '#6B7280'} />}</td><td>{d.department}</td>
                  <td><span className="avatars">{(d.assigned_to || []).map((id) => <Avatar key={id} name={maps.employees.get(String(id)) || '?'} size={20} />)}</span></td>
                  <td className="num">{d.rev_internal || 0} / {d.rev_client || 0}</td>
                </tr>))}
              {report.deliveries.length === 0 && <tr><td colSpan={7} className="muted-note">No deliveries in this period.</td></tr>}
            </tbody>
          </table>
        ) : (
          <table className="rtable clickable">
            <thead><tr><th>Date</th><th>Task</th><th>Client</th><th>Kind</th><th>Note</th><th>Logged by</th></tr></thead>
            <tbody>
              {report.bounceLog.slice(0, 200).map((b) => (
                <tr key={b.id} onClick={() => setOpenId(b.task_id)}>
                  <td className="mono">{fmtDate(b.day)}</td><td className="strong">{b.task.title}</td><td>{maps.clients.get(String(b.task.client_id))}</td>
                  <td><span className={`rev-pill ${b.bounce_type}`}>{b.bounce_type}</span></td><td>{b.note || <em className="muted-note">No note</em>}</td>
                  <td>{maps.employees.get(String(b.logged_by)) || ''}</td>
                </tr>))}
              {report.bounceLog.length === 0 && <tr><td colSpan={6} className="muted-note">No bounces in this period.</td></tr>}
            </tbody>
          </table>)}
        {(list === 'deliveries' ? report.deliveries.length : report.bounceLog.length) > 200 && <div className="muted-note">Showing the first 200 — export the CSV for everything.</div>}
      </section>

      {openTask && <RecordDrawer entity="tasks" row={openTask} onClose={() => setOpenId(null)} />}
    </div>
  )
}
