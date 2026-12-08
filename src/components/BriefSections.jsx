import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Plus, X } from 'lucide-react'

export const SECTION_KINDS = [
  ['text', 'Long text'], ['line', 'One line'], ['links', 'Links'], ['checklist', 'Checklist'],
]
export const emptyValue = (kind) => (kind === 'links' || kind === 'checklist' ? [] : '')

const URL_RE = /https?:\/\/[^\s<>"')]+/gi
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }

/** Textarea that grows with its content and saves when you leave it. */
export function AutoText({ value, onCommit, placeholder, minRows = 3, className = '' }) {
  const [v, setV] = useState(value || '')
  const ref = useRef(null)
  useEffect(() => { setV(value || '') }, [value])
  useEffect(() => { const t = ref.current; if (t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px` } }, [v])
  return (
    <textarea ref={ref} className={`form-input brief-text ${className}`} rows={minRows} value={v} placeholder={placeholder}
      onChange={(e) => setV(e.target.value)} onBlur={() => { if ((v || '') !== (value || '')) onCommit(v) }} />
  )
}

/** Links found inside a piece of text, as clickable chips. */
export function FoundLinks({ text }) {
  const urls = [...new Set((text || '').match(URL_RE) || [])]
  if (!urls.length) return null
  return (
    <div className="found-links">
      {urls.map((u) => <a key={u} href={u} target="_blank" rel="noreferrer noopener" className="link-chip"><ExternalLink size={11} />{host(u)}</a>)}
    </div>
  )
}

function LinksField({ value, onCommit }) {
  const items = Array.isArray(value) ? value : []
  const [label, setLabel] = useState('')
  const [url, setUrl] = useState('')
  const [err, setErr] = useState('')
  const add = () => {
    const link = url.trim()
    if (!link) return
    if (!/^https?:\/\/\S+$/i.test(link)) return setErr('Paste a full link starting with https://')
    setErr('')
    onCommit([...items, { label: label.trim() || host(link), url: link }])
    setLabel(''); setUrl('')
  }
  return (
    <div className="brief-links">
      {items.map((it, i) => (
        <div className="brief-link" key={`${it.url}-${i}`}>
          <a href={it.url} target="_blank" rel="noreferrer noopener" title={it.url}><ExternalLink size={13} /><span>{it.label || host(it.url)}</span><small>{host(it.url)}</small></a>
          <button className="icon-btn" aria-label={`Remove ${it.label || it.url}`} onClick={() => onCommit(items.filter((_, j) => j !== i))}><X size={13} /></button>
        </div>))}
      <div className="brief-link-add">
        <input className="form-input slim" placeholder="Name (optional)" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Link name" />
        <input className="form-input slim grow" placeholder="Paste a link…" value={url} onChange={(e) => { setUrl(e.target.value); setErr('') }}
          onKeyDown={(e) => e.key === 'Enter' && add()} aria-label="Link address" />
        <button className="btn btn-ghost sm" onClick={add} disabled={!url.trim()}><Plus size={13} /> Add</button>
      </div>
      {err && <div className="form-error">{err}</div>}
    </div>
  )
}

function ChecklistField({ value, onCommit }) {
  const items = Array.isArray(value) ? value : []
  const [text, setText] = useState('')
  const add = () => { const t = text.trim(); if (t) { onCommit([...items, { text: t, done: false }]); setText('') } }
  const set = (i, patch) => onCommit(items.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  return (
    <div className="brief-checks">
      {items.map((it, i) => (
        <div className={`brief-check${it.done ? ' done' : ''}`} key={i}>
          <input type="checkbox" checked={!!it.done} onChange={(e) => set(i, { done: e.target.checked })} aria-label={it.text} />
          <input className="brief-check-text" defaultValue={it.text} aria-label={`Item ${i + 1}`}
            onBlur={(e) => { const t = e.target.value.trim(); if (!t) onCommit(items.filter((_, j) => j !== i)); else if (t !== it.text) set(i, { text: t }) }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
          <button className="icon-btn" aria-label={`Remove ${it.text}`} onClick={() => onCommit(items.filter((_, j) => j !== i))}><X size={13} /></button>
        </div>))}
      <div className="brief-check-add">
        <Plus size={13} />
        <input className="brief-check-text" placeholder="Add an item…" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()} onBlur={add} aria-label="New checklist item" />
      </div>
    </div>
  )
}

/** One skeleton section, filled in for one task. */
export function Section({ section, value, onChange }) {
  const { kind, label, hint } = section
  return (
    <section className="brief-section" aria-label={label}>
      <h4>{label}</h4>
      {hint && <p className="brief-hint">{hint}</p>}
      {kind === 'line' && <AutoText minRows={1} className="line" value={value} onCommit={onChange} placeholder="…" />}
      {kind === 'text' && <><AutoText value={value} onCommit={onChange} placeholder="Write here…" /><FoundLinks text={value} /></>}
      {kind === 'links' && <LinksField value={value} onCommit={onChange} />}
      {kind === 'checklist' && <ChecklistField value={value} onCommit={onChange} />}
    </section>
  )
}

/** All sections of a type's skeleton. `data` is the task's brief_data; `onChange(id, value)` saves one section. */
export default function BriefSections({ skeleton, data, onChange }) {
  return (
    <div className="brief-sections">
      {skeleton.map((s) => <Section key={s.id} section={s} value={data?.[s.id] ?? emptyValue(s.kind)} onChange={(v) => onChange(s.id, v)} />)}
    </div>
  )
}
