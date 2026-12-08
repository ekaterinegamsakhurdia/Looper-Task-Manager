import { useMemo, useRef, useState } from 'react'
import { useData } from '../context/DataContext'
import { Avatar } from './ui'

export const MENTION_RE = /@([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)/g

/** Comment text with @handles that belong to a teammate highlighted. */
export function RichText({ text }) {
  const { employees } = useData()
  const byHandle = useMemo(() => new Map(employees.filter((e) => e.username).map((e) => [e.username.toLowerCase(), e])), [employees])
  const parts = []
  let last = 0
  for (const m of String(text).matchAll(MENTION_RE)) {
    const person = byHandle.get(m[1].toLowerCase())
    if (!person) continue
    if (m.index > last) parts.push(text.slice(last, m.index))
    parts.push(<span key={m.index} className="mention" title={person.full_name}>@{m[1]}</span>)
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

/** Single-line input; typing "@" offers teammates (↑ ↓ Enter / Tab / click to pick). */
export function MentionInput({ value, onChange, onSubmit, placeholder }) {
  const { employees } = useData()
  const ref = useRef(null)
  const [caret, setCaret] = useState(0)
  const [active, setActive] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  const token = useMemo(() => {
    const m = /(^|\s)@([A-Za-z0-9_.]*)$/.exec(value.slice(0, caret))
    return m ? { query: m[2].toLowerCase(), start: caret - m[2].length - 1 } : null
  }, [value, caret])

  const matches = useMemo(() => {
    if (!token || dismissed) return []
    return employees.filter((e) => e.active !== false && e.username &&
      (e.username.toLowerCase().includes(token.query) || e.full_name.toLowerCase().includes(token.query))).slice(0, 6)
  }, [token, dismissed, employees])

  const pick = (e) => {
    const next = `${value.slice(0, token.start)}@${e.username} ${value.slice(caret)}`
    const pos = token.start + e.username.length + 2
    onChange(next); setActive(0)
    requestAnimationFrame(() => { ref.current?.focus(); ref.current?.setSelectionRange(pos, pos); setCaret(pos) })
  }

  const onKeyDown = (ev) => {
    if (matches.length) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); setActive((a) => (a + 1) % matches.length); return }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); setActive((a) => (a - 1 + matches.length) % matches.length); return }
      if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); pick(matches[active] || matches[0]); return }
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); setDismissed(true); return }
    }
    if (ev.key === 'Enter') onSubmit?.()
  }

  return (
    <div className="mention-wrap">
      {matches.length > 0 && (
        <div className="mention-list" role="listbox">
          {matches.map((e, i) => (
            <button key={e.id} type="button" role="option" aria-selected={i === active} className={`mention-item${i === active ? ' active' : ''}`}
              onMouseDown={(ev) => { ev.preventDefault(); pick(e) }}>
              <Avatar name={e.full_name} size={18} /><span>{e.full_name}</span><span className="muted-note">@{e.username}</span>
            </button>))}
        </div>)}
      <input ref={ref} className="form-input slim grow" placeholder={placeholder} value={value}
        onChange={(e) => { onChange(e.target.value); setCaret(e.target.selectionStart ?? e.target.value.length); setDismissed(false); setActive(0) }}
        onKeyUp={(e) => setCaret(e.currentTarget.selectionStart ?? 0)} onClick={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
        onKeyDown={onKeyDown} aria-label="Comment" />
    </div>
  )
}
