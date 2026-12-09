import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useData } from '../context/DataContext'
import { ENTITIES } from '../lib/properties'
import { addDays } from '../lib/filters'
import { assignmentNote } from '../lib/assign'
import { PropertyInput } from './Property'

const FIELDS = {
  tasks: ['client_id', 'task_type', 'department', 'priority', 'stage', 'assigned_to', 'internal_deadline', 'deadline', 'description'],
  clients: ['am_owner_id', 'status', 'tier', 'industry', 'platforms'],
  campaigns: ['client_id', 'status', 'start_date', 'am_owner_ids', 'advertiser_ids'],
}
// every task needs a client and BOTH deadlines (internal = when the team is done, client = what we promised)
const REQUIRED = { tasks: ['client_id', 'internal_deadline', 'deadline'], campaigns: ['client_id'] }

export default function NewRecordModal({ entity, preset = {}, onClose, onCreated }) {
  const { props, getOptions, insertRow, notify, maps, meId } = useData()
  const def = ENTITIES[entity]
  const list = props[entity]
  const titleProp = list.find((p) => p.title)
  const firstOption = (kind) => getOptions(kind)[0]?.value ?? null
  const [values, setValues] = useState(() => ({
    [titleProp.key]: '',
    ...(entity === 'tasks' ? { stage: firstOption('stage'), priority: getOptions('priority')[2]?.value ?? firstOption('priority') } : {}),
    ...(entity === 'clients' ? { status: firstOption('client_status') } : {}),
    ...(entity === 'campaigns' ? { status: firstOption('campaign_status') } : {}),
    ...preset,
  }))
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' && !document.querySelector('.pop')) onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const fields = FIELDS[entity].map((k) => list.find((p) => p.key === k)).filter(Boolean)
  const required = REQUIRED[entity] || []
  const set = (key, v) => setValues((s) => {
    const next = { ...s, [key]: v }
    // choosing the client deadline first suggests an internal deadline the day before (still editable)
    if (key === 'deadline' && v && !s.internal_deadline && entity === 'tasks') next.internal_deadline = addDays(v, -1)
    return next
  })

  const create = async () => {
    if (!String(values[titleProp.key]).trim()) return notify('Please enter a name', 'error')
    const lacking = required.map((k) => list.find((p) => p.key === k)).find((p) => p && (values[p.key] === undefined || values[p.key] === null || values[p.key] === ''))
    if (lacking) return notify(`Please set the ${lacking.label.toLowerCase()}`, 'error')
    if (entity === 'tasks' && values.internal_deadline > values.deadline) return notify('The internal deadline can’t be after the client deadline', 'error')
    const row = { ...values, [titleProp.key]: String(values[titleProp.key]).trim() }
    for (const k of Object.keys(row)) if (row[k] === undefined) delete row[k]
    setSaving(true)
    const { data } = await insertRow(def.table, row)
    setSaving(false)
    if (data) {
      const note = entity === 'tasks' ? assignmentNote([], data.assigned_to, { maps, meId }) : null
      notify(`${def.singular[0].toUpperCase() + def.singular.slice(1)} created${note ? ` · ${note}` : ''}`)
      if (onCreated) onCreated(data); else onClose()
    }
  }

  return (
    <aside className="create-pane" role="dialog" aria-label={`New ${def.singular}`}>
      <div className="drawer-head">
        <strong className="pane-title">New {def.singular}</strong>
        <button className="icon-btn" aria-label="Close" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="drawer-body">
        <div className="prop-list">
          <div className="prop-line">
            <label>{titleProp.label}</label>
            <div className="prop-control">
              <input className="form-input slim" autoFocus value={values[titleProp.key]} onChange={(e) => set(titleProp.key, e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && create()} placeholder="Name…" />
            </div>
          </div>
          {fields.map((p) => (
            <div className="prop-line" key={p.key}>
              <label>{p.label}{required.includes(p.key) && ' *'}</label>
              <div className="prop-control"><PropertyInput prop={p} row={values} onChange={(v) => set(p.key, v)} /></div>
            </div>))}
        </div>
      </div>
      <div className="pane-foot modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={saving} onClick={create}>Create</button>
      </div>
    </aside>
  )
}
