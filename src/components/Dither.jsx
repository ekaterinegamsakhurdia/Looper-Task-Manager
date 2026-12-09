import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useData } from '../context/DataContext'
import { burst, burstRect, drawGradient, drawLoadingLoop, drawStillBurst, dissolve, fxAllowed, fxOn, infinityBurst, PALETTES, reducedMotion, setFx, themeColors } from '../lib/dither'

/** Re-runs `draw` whenever the canvas is resized or the theme flips. */
function useCanvasDraw(draw, deps = []) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return undefined
    const run = () => { if (cv.clientWidth) draw(cv, themeColors()) }
    run()
    const ro = new ResizeObserver(run); ro.observe(cv)
    const mo = new MutationObserver(run); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] })
    return () => { ro.disconnect(); mo.disconnect() }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}

/** A still, frozen-mid-explosion picture for empty and error states. */
export function DitherArt({ tone = 'accent', seed = 7, size = 150, label }) {
  const ref = useCanvasDraw((cv, t) => {
    const colors = tone === 'danger' ? PALETTES.client : tone === 'ok' ? PALETTES.delivered
      : t.light ? ['#4b3fd0', '#6a5cff', '#8f84ff', '#c3bcff'] : ['#ffffff', '#b8acff', '#7c5cfc', '#4a36c4', '#2a1f7a']
    drawStillBurst(cv, { colors, seed, px: 4 })
  }, [tone, seed])
  return <canvas ref={ref} className="dither-art" style={{ width: size, height: size }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />
}

/** Colour ramps for the page-header band: each page gets its own tint (dark theme: saturated → deep; light theme: pastel, low strength). */
const TONES = {
  violet: { dark: ['#7c5cfc', '#5b43d6', '#3b2c9c', '#251b66'], light: ['#6a5cff', '#8f84ff', '#b9b1ff', '#dcd8ff'] },
  blue: { dark: ['#3b82f6', '#2563eb', '#1d3f9e', '#142a6b'], light: ['#3b82f6', '#7aaaf8', '#a9c6fb', '#d4e3fd'] },
  teal: { dark: ['#14b8a6', '#0f8f84', '#0b5f5a', '#083a3c'], light: ['#14b8a6', '#6fd3c8', '#a8e6df', '#d3f3ef'] },
  pink: { dark: ['#ec4899', '#b8337a', '#7a2255', '#4a1536'], light: ['#ec4899', '#f19bc5', '#f7c3de', '#fbe0ee'] },
}

/** A static dithered gradient that sits behind a page header. */
export function DitherBackdrop({ tone = 'violet' }) {
  const ref = useCanvasDraw((cv, t) => {
    const set = TONES[tone] || TONES.violet
    drawGradient(cv, { colors: t.light ? set.light : set.dark, px: 3, from: [1, 0.15], alpha: t.light ? 0.42 : 0.85 })
  }, [tone])
  return <canvas ref={ref} className="dither-backdrop" aria-hidden="true" />
}

/** The header every page opens with: title, subtitle, actions, on a dithered band in the page's own tint. */
export function PageHeader({ title, subtitle, tone = 'violet', children }) {
  return (
    <div className="page-header dithered" data-tone={tone}>
      <DitherBackdrop tone={tone} />
      <div><h1 className="page-title">{title}</h1><div className="page-subtitle">{subtitle}</div></div>
      {children}
    </div>
  )
}

/** Two static dithered glows (violet top-left, blue bottom-right) for the sign-in scene. */
export function SceneGlow({ light = false }) {
  const a = useCanvasDraw((cv) => drawGradient(cv, { colors: light ? ['#b9afff', '#cfc8ff', '#e3deff', '#f1eeff'] : ['#33279a', '#241c70', '#150f45', '#0a0824'], px: 4, from: [0.02, 0.02], reach: 0.8, alpha: light ? 0.7 : 0.5 }), [light])
  const b = useCanvasDraw((cv) => drawGradient(cv, { colors: light ? ['#a7c2ff', '#c3d6ff', '#dbe6ff', '#edf3ff'] : ['#163a94', '#0f2a6c', '#0a1c48', '#060f28'], px: 4, from: [1, 1], reach: 0.8, alpha: light ? 0.65 : 0.45 }), [light])
  return <><canvas ref={a} className="as-layer as-dither d1" aria-hidden="true" /><canvas ref={b} className="as-layer as-dither d2" aria-hidden="true" /></>
}

/** The loading screen: a dotted infinity with a travelling glow. */
function LoadingArt() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const t = themeColors()
    return drawLoadingLoop(cv, { colors: t.light ? ['#4b3fd0', '#6a5cff', '#9a90ff', '#c9c4ff'] : ['#ffffff', '#9fe7ff', '#4aa8ff', '#6a5cff', '#3a2a9a'], still: reducedMotion() })
  }, [])
  return <canvas ref={ref} className="loading-loop" aria-hidden="true" />
}

/**
 * Whatever covers the app: the sign-in scene or the loading screen. When it is no longer needed it plays its exit
 * (sign-in: the loop bursts and the scene dissolves outward; loading: the dots settle away) before leaving.
 */
export function Cover({ kind, renderLogin, onGone }) {
  const [shown, setShown] = useState(kind)          // what is painted right now (stays during an exit)
  const [leaving, setLeaving] = useState(false)
  const host = useRef(null)

  useEffect(() => {
    if (kind) { setShown(kind); setLeaving(false); return undefined }
    if (!shown) return undefined
    let alive = true
    const el = host.current
    const finish = () => { if (alive) { setShown(null); setLeaving(false); onGone?.(shown) } }
    if (!el || !fxAllowed()) { finish(); return undefined }
    setLeaving(true)
    if (shown === 'login') {
      const stage = el.querySelector('.loop-stage')?.getBoundingClientRect()
      const rect = stage && stage.width ? stage : { left: innerWidth * 0.15, top: innerHeight * 0.2, width: innerWidth * 0.4, height: innerHeight * 0.5 }
      window.dispatchEvent(new Event('looper:loop-scatter'))      // the loop's own particles fly apart
      infinityBurst(rect)
      dissolve(el, { origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, duration: 1250, cell: 8 }).then(finish)
    } else {
      dissolve(el, { mode: 'down', duration: 650, cell: 10 }).then(finish)
    }
    return () => { alive = false }
  }, [kind]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!shown) return null
  return (
    <div ref={host} className={`cover ${shown}${leaving ? ' leaving' : ''}`}>
      {shown === 'login' ? renderLogin() : (
        <div className="cover-loading"><LoadingArt /><div className="muted-note">Loading…</div></div>)}
    </div>
  )
}

/** Plays the small effects: Delivered, bounces, record months, the logo. Mounted once, inside the app. */
export function FxLayer() {
  const { getOptions, db } = useData()
  const stagesRef = useRef(null)
  stagesRef.current = getOptions('stage', { includeArchived: true })
  const dbRef = useRef(db); dbRef.current = db

  useEffect(() => {
    const target = (id) => {
      for (const el of document.querySelectorAll(`[data-row-id="${id}"]`)) { const r = el.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) return r }
      const head = document.querySelector('.brief-pane .drawer-head, .drawer.wide .drawer-head')
      return head ? head.getBoundingClientRect() : null
    }
    const later = (fn) => setTimeout(() => requestAnimationFrame(fn), 140)   // let the card land in its new column first
    const on = (e) => {
      const d = e.detail || {}
      if (!fxAllowed()) return
      if (d.type === 'task-updated') {
        const meta = (v) => stagesRef.current.find((o) => o.value === v)?.meta || {}
        if (d.to && d.to !== d.from && meta(d.to).delivered && !meta(d.from).delivered) {
          later(() => burstRect(target(d.id), { count: 90, speed: 210, life: 560, drag: 0.92, colors: PALETTES.delivered }))
        }
      } else if (d.type === 'bounce') {
        later(() => {
          const r = target(d.id)
          if (d.kind === 'client') burstRect(r, { count: 130, speed: 340, life: 430, drag: 0.9, colors: PALETTES.client })
          else burstRect(r, { count: 70, speed: 150, life: 780, drag: 0.94, gravity: 40, colors: PALETTES.internal })
        })
      } else if (d.type === 'record') {
        later(() => { const el = document.querySelector(d.selector || '.kpi.primary .kpi-value'); if (el) burstRect(el.getBoundingClientRect(), { count: 150, speed: 300, life: 900, drag: 0.93, colors: PALETTES.record }) })
      } else if (d.type === 'logo') {
        const el = document.querySelector('.sidebar .logo-mark')
        if (el) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { count: 55, speed: 160, life: 650, drag: 0.93, radius: 8, colors: PALETTES.signin }) }
      }
    }
    window.addEventListener('looper:fx', on)
    return () => window.removeEventListener('looper:fx', on)
  }, [])
  return null
}

/** Turns the effects off / on for this device. */
export function FxToggle() {
  const [on, setOn] = useState(fxOn())
  useEffect(() => { const f = () => setOn(fxOn()); window.addEventListener('looper:fx-pref', f); return () => window.removeEventListener('looper:fx-pref', f) }, [])
  return (
    <button className={`icon-btn fx-toggle${on ? ' on' : ''}`} aria-pressed={on} title={on ? 'Effects are on — click to turn them off on this device' : 'Effects are off — click to turn them on'}
      aria-label={on ? 'Turn effects off' : 'Turn effects on'} onClick={() => setFx(!on)}><Sparkles size={14} /></button>
  )
}
