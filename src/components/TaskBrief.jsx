import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ListPlus, Pencil, Trash2, X } from 'lucide-react'
import { useData } from '../context/DataContext'
import { setPatch } from '../lib/properties'
import { assignmentNote } from '../lib/assign'
import { PropertyInput } from './Property'
import { ConfirmButton, Tag } from './ui'
import TaskExtras from './TaskExtras'
import BriefSections, { AutoText, FoundLinks } from './BriefSections'
import SkeletonEditor from './SkeletonEditor'

const KEY = ['stage', 'priority', 'department', 'task_type', 'assigned_to', 'client_id', 'internal_deadline', 'deadline']
const HIDE_IN_MORE = new Set(['title', 'description', ...KEY])

/** A task opened as a brief: key properties on top, then the skeleton of its type, free details, links, comments.
 *  Used in the half-page panel on the Tasks pages and inside the drawer when opened from a client / campaign. */
export default function TaskBrief({ row, onClose, canEscape = true }) {
  const { props, updateRow, deleteRow, isDeveloper, notify, optionMeta, getOptions, maps, meId, rows } = useData()
  const list = props.tasks
  const byKey = useMemo(() => Object.fromEntries(list.map((p) => [p.key, p])), [list])
  const [title, setTitle] = useState(row.title || '')
  const [editSkeleton, setEditSkeleton] = useState(false)
  useEffect(() => { setTitle(row.title || '') }, [row.id, row.title])
  useEffect(() => {
    if (!canEscape) return undefined
    const k = (e) => { if (e.key === 'Escape' && !document.querySelector('.modal, .create-pane')) onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose, canEscape])

  const change = (prop, value) => {
    if (prop.key === 'assigned_to') {
      const note = assignmentNote(row.assigned_to, value, { maps, meId })
      if (note) notify(note)
    }
    return updateRow('tasks', row.id, setPatch(row, prop, value))
  }
  const commitTitle = () => {
    const t = title.trim()
    if (!t) return setTitle(row.title || '')
    if (t !== row.title) updateRow('tasks', row.id, { title: t })
  }
  const saveSection = (id, value) => updateRow('tasks', row.id, { brief_data: { ...(rows.tasks.find((t) => t.id === row.id)?.brief_data || row.brief_data || {}), [id]: value } })
  const remove = async () => {
    const { error } = await deleteRow('tasks', row.id)
    if (!error) { notify('Deleted task'); onClose() }
  }

  const typeOpt = getOptions('task_type', { includeArchived: true }).find((o) => o.value === row.task_type)
  const skeleton = typeOpt?.meta?.skeleton || []
  const lateOrder = row.internal_deadline && row.deadline && String(row.internal_deadline).slice(0, 10) > String(row.deadline).slice(0, 10)
  const more = list.filter((p) => !HIDE_IN_MORE.has(p.key))

  return (
    <div className="task-brief">
      <div className="drawer-head">
        <input className="drawer-title" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={commitTitle}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} aria-label="Title" />
        <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
      </div>
      <div className="drawer-body">
        <div className="brief-props">
          {KEY.map((k) => byKey[k]).filter(Boolean).map((p) => (
            <div className={`prop-line${p.key === 'assigned_to' ? ' wide' : ''}`} key={p.key}>
              <label>{p.label}{p.required && ' *'}</label>
              <div className="prop-control"><PropertyInput prop={p} row={row} onChange={(v) => change(p, v)} /></div>
            </div>))}
        </div>
        {lateOrder && <div className="notice warn"><AlertTriangle size={13} /> The internal deadline is after the client deadline.</div>}

        <section className="brief-block" aria-label="Brief">
          <div className="brief-block-head">
            <h3>Brief</h3>
            {typeOpt && <Tag label={typeOpt.value} color={typeOpt.color} />}
            <span className="grow" />
            {isDeveloper && typeOpt && (
              <button className="btn btn-ghost sm" onClick={() => setEditSkeleton(true)}>
                {skeleton.length ? <><Pencil size={12} /> Edit skeleton</> : <><ListPlus size={12} /> Create skeleton</>}</button>)}
          </div>
          {!row.task_type && <div className="muted-note">Choose a task type above and its brief skeleton appears here — the same structure for every task of that type.</div>}
          {row.task_type && skeleton.length === 0 && (
            <div className="muted-note">There is no skeleton for <strong>{row.task_type}</strong> yet.{isDeveloper ? ' Create one and every task of this type will share it.' : ' A developer can create one under Customize → Task types.'}</div>)}
          {skeleton.length > 0 && <BriefSections skeleton={skeleton} data={row.brief_data} onChange={saveSection} />}

          <section className="brief-section" aria-label="Details">
            <h4>Details</h4>
            <p className="brief-hint">Anything that doesn't fit above: context, text, pasted links.</p>
            <AutoText minRows={5} value={row.description} onCommit={(v) => updateRow('tasks', row.id, { description: v || null })} placeholder="Write here…" />
            <FoundLinks text={row.description} />
          </section>
        </section>

        <TaskExtras task={row} />

        {more.length > 0 && (
          <details className="more-props">
            <summary>More properties</summary>
            <div className="prop-list">
              {more.map((p) => (
                <div className="prop-line" key={p.key}>
                  <label>{p.label}{p.custom && <span className="custom-dot" title="Custom property" />}</label>
                  <div className="prop-control"><PropertyInput prop={p} row={row} onChange={(v) => change(p, v)} /></div>
                </div>))}
            </div>
          </details>)}

        {isDeveloper && (
          <div className="drawer-foot">
            <ConfirmButton label="Delete task" icon={<Trash2 size={13} />} onConfirm={remove} />
          </div>)}
      </div>
      {editSkeleton && typeOpt && <SkeletonEditor option={typeOpt} onClose={() => setEditSkeleton(false)} />}
    </div>
  )
}
