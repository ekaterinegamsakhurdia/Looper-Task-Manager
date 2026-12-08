import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Modal, SortableList } from './ui'
import { SECTION_KINDS } from './BriefSections'

const newId = () => `s_${Math.random().toString(36).slice(2, 8)}`

/** Edit the brief skeleton of one task type. Every task of that type shows exactly this skeleton. */
export default function SkeletonEditor({ option, onClose }) {
  const { updateRow, getOptions, rows, notify } = useData()
  const [sections, setSections] = useState(() => (option.meta?.skeleton || []).map((s) => ({ ...s })))
  const others = getOptions('task_type', { includeArchived: true }).filter((o) => o.id !== option.id && o.meta?.skeleton?.length)
  const using = useMemo(() => rows.tasks.filter((t) => t.task_type === option.value).length, [rows.tasks, option.value])
  const set = (id, patch) => setSections((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const save = async () => {
    const clean = sections.map((s) => ({ ...s, label: s.label.trim() })).filter((s) => s.label)
    const { error } = await updateRow('config_options', option.id, { meta: { ...(option.meta || {}), skeleton: clean } })
    if (!error) { notify(`Skeleton for ${option.value} saved — ${using} task${using === 1 ? '' : 's'} now use it`); onClose() }
  }
  const copyFrom = (id) => {
    const src = others.find((o) => o.id === id)
    if (src) setSections(src.meta.skeleton.map((s) => ({ ...s, id: newId() })))
  }

  return (
    <Modal title={`Skeleton · ${option.value}`} onClose={onClose} width={640}>
      <p className="muted-note">The structure every <strong>{option.value}</strong> task shares. Each task fills in its own answers; change the skeleton here and
        all {using} existing task{using === 1 ? '' : 's'} of this type follow. Answers to a section you delete are kept, just hidden.</p>
      <div className="sk-list">
        <SortableList items={sections} getKey={(s) => s.id} onReorder={setSections}
          renderItem={(s, _i, dragProps, grip) => (
            <div className="sk-row">
              <span className="opt-grip" title="Drag to reorder" {...dragProps}>{grip}</span>
              <div className="sk-fields">
                <div className="sk-top">
                  <input className="form-input slim grow" value={s.label} placeholder="Section title" aria-label="Section title"
                    onChange={(e) => set(s.id, { label: e.target.value })} />
                  <select className="mini-select" value={s.kind} aria-label="Section type" onChange={(e) => set(s.id, { kind: e.target.value })}>
                    {SECTION_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </select>
                </div>
                <input className="form-input slim" value={s.hint || ''} placeholder="Hint shown under the title (optional)" aria-label="Section hint"
                  onChange={(e) => set(s.id, { hint: e.target.value })} />
              </div>
              <button className="icon-btn danger" aria-label={`Delete ${s.label || 'section'}`} onClick={() => setSections((l) => l.filter((x) => x.id !== s.id))}><Trash2 size={14} /></button>
            </div>)} />
        {sections.length === 0 && <div className="empty-state sm">No sections yet. Tasks of this type will only have the free-form details box.</div>}
      </div>
      <div className="row-gap top">
        <button className="btn btn-ghost" onClick={() => setSections((l) => [...l, { id: newId(), label: '', kind: 'text', hint: '' }])}><Plus size={14} /> Add section</button>
        {others.length > 0 && (
          <select className="mini-select" value="" aria-label="Start from another type" onChange={(e) => e.target.value && copyFrom(e.target.value)}>
            <option value="">Start from another type…</option>
            {others.map((o) => <option key={o.id} value={o.id}>{o.value}</option>)}
          </select>)}
      </div>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>Save skeleton</button>
      </div>
    </Modal>
  )
}
