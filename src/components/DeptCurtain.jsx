import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { runLogo } from '../lib/particleLogo'
import { fxAllowed } from '../lib/dither'
import { useTheme } from '../lib/theme'
import ThemeToggle from './ThemeToggle'

const SHAPE = { design: 'design', production: 'production', dm: 'dm', 'digital marketing': 'dm', copy: 'copy', copywriting: 'copy' }
const CAPTION = { design: 'Curves, layouts, polish', production: 'Shoots, edits, delivery', dm: 'Targets, budgets, results', copy: 'Words, hooks, final lines' }
const shapeOf = (name) => SHAPE[String(name).trim().toLowerCase()] || `m:${String(name).trim().charAt(0).toUpperCase() || '·'}`
const keyOf = (name) => String(name).trim().toLowerCase()

function Card({ dept, index, count, active, pointer, still, light, onPick, onHot }) {
  const cv = useRef(null)
  const lightRef = useRef(light); lightRef.current = light
  useEffect(() => { cv.current?._logo?.setLight(light) }, [light])   // switching theme recolours in place, no new intro
  useEffect(() => {
    const logo = runLogo(cv.current, { shape: shapeOf(dept.value), color: dept.color || '#8f6bff', delay: 0.28 + index * 0.09, still, pointer, light: lightRef.current })
    cv.current._logo = logo
    return () => logo.stop()
  }, [dept.value, dept.color, index, still, pointer])
  const hot = (on) => { cv.current?._logo?.hot(on); onHot?.(on) }
  return (
    <button type="button" className={`dept-card${active ? ' active' : ''}`} style={{ '--c': dept.color || '#8f6bff', '--i': index }}
      onClick={() => onPick(dept.value)} onPointerEnter={() => hot(true)} onPointerLeave={() => hot(false)} onFocus={() => hot(true)} onBlur={() => hot(false)}
      aria-label={`${dept.value} board, ${count} ${count === 1 ? 'task' : 'tasks'}`} aria-current={active ? 'page' : undefined} data-dept={dept.value}>
      <span className="dept-mark" aria-hidden="true" />
      <span className="dept-name" aria-hidden="true">{dept.value}</span>
      <canvas ref={cv} className="dept-logo" aria-hidden="true" />
      <span className="dept-cap" aria-hidden="true"><b>{count} {count === 1 ? 'task' : 'tasks'}</b>{CAPTION[keyOf(dept.value)] || 'Department board'}</span>
    </button>
  )
}

/** The department picker: a sheet that drops from the top of the window with one tall card per department. */
export default function DeptCurtain({ departments, counts, current, onPick, onClose }) {
  const [shown, setShown] = useState(false)
  const [still, setStill] = useState(() => !fxAllowed())
  const { theme } = useTheme()
  const pointer = useRef(null)
  const closing = useRef(false)
  const sheet = useRef(null)

  useEffect(() => {
    const f = () => setStill(!fxAllowed())
    window.addEventListener('looper:fx-pref', f)
    const move = (e) => { pointer.current = { x: e.clientX, y: e.clientY } }
    window.addEventListener('pointermove', move, { passive: true })
    const r = requestAnimationFrame(() => setShown(true))
    const prev = document.activeElement
    queueMicrotask(() => (sheet.current?.querySelector('.dept-card.active') || sheet.current?.querySelector('.dept-card'))?.focus({ preventScroll: true }))
    return () => { window.removeEventListener('looper:fx-pref', f); window.removeEventListener('pointermove', move); cancelAnimationFrame(r); prev?.focus?.({ preventScroll: true }) }
  }, [])

  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const leave = (after) => {
    if (closing.current) return
    closing.current = true
    setShown(false)
    setTimeout(() => after?.(), reduced ? 0 : 320)
  }
  const pick = (v) => leave(() => onPick(v))
  const dismiss = () => leave(onClose)

  const onKey = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); dismiss(); return }
    const cards = [...sheet.current.querySelectorAll('.dept-card')]
    const i = cards.indexOf(document.activeElement)
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); cards[(i + 1) % cards.length]?.focus() }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); cards[(i - 1 + cards.length) % cards.length]?.focus() }
    else if (e.key === 'Tab') {
      const f = [...sheet.current.querySelectorAll('button')]
      const at = f.indexOf(document.activeElement)
      if (e.shiftKey && at <= 0) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus() }
    }
  }

  return (
    <div className={`curtain${shown ? ' shown' : ''}`} data-theme={theme} role="dialog" aria-modal="true" aria-label="Choose a department board" onKeyDown={onKey}>
      <div className="curtain-veil" onClick={dismiss} />
      <div className="curtain-sheet" ref={sheet}>
        <header className="curtain-head">
          <h2>Department boards</h2>
          <span className="curtain-tools"><ThemeToggle /><button type="button" className="icon-btn" aria-label="Close" onClick={dismiss}><X size={16} /></button></span>
        </header>
        <div className="curtain-grid" style={{ '--n': departments.length }}>
          {departments.map((d, i) => (
            <Card key={d.value} dept={d} index={i} count={counts[d.value] || 0} active={current === d.value} pointer={pointer} still={still} light={theme === 'light'} onPick={pick} />))}
        </div>
      </div>
    </div>
  )
}
