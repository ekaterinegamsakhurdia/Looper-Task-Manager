// Dithered explosions: chunky square "pixels" that thin out through an ordered (Bayer) pattern instead of fading smoothly.
// Everything here is plain canvas; nothing runs unless an effect is playing.

const KEY = 'looper:fx'
export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export const fxOn = () => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
/** Effects play only when the person hasn't turned them off on this device and the OS doesn't ask for less motion. */
export const fxAllowed = () => fxOn() && !reducedMotion()
export const setFx = (on) => {
  try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* ignore */ }
  window.dispatchEvent(new Event('looper:fx-pref'))
}
/** Tell the effects layer something happened ('task-updated', 'bounce', 'record', 'logo'). */
export const emitFx = (type, detail = {}) => window.dispatchEvent(new CustomEvent('looper:fx', { detail: { type, ...detail } }))

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
/** 0…1 threshold for a cell; a cell is drawn when its strength is above this. */
export const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16

export const rng = (seed = 1) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 } }
const rand = (a, b) => a + Math.random() * (b - a)

/** Colour palettes, bright → dim. Read live from the theme where it makes sense. */
export const PALETTES = {
  signin: ['#ffffff', '#8fe9ff', '#3da9ff', '#6a5cff', '#c04dff'],
  delivered: ['#f0fff8', '#7cf0be', '#34d399', '#10b981', '#0f766e'],
  internal: ['#ffe9a8', '#fcd34d', '#f59e0b', '#c2710c', '#7c3a06'],
  client: ['#ffb0b0', '#ff6b6b', '#ef4444', '#c01c3c', '#7f1020'],
  record: ['#ffffff', '#ffe27a', '#ffb02e', '#ff6ad5', '#8b5cf6'],
}
export const themeColors = () => {
  const cs = getComputedStyle(document.documentElement)
  const v = (n, f) => cs.getPropertyValue(n).trim() || f
  return { accent: v('--violet', '#7c5cfc'), text: v('--text', '#ddd'), ok: v('--ok', '#10b981'), danger: v('--danger', '#ef4444'), amber: v('--amber', '#f59e0b'), light: document.documentElement.dataset.theme === 'light' }
}

// ── The shared particle layer ──────────────────────────────────────────────
const slow = () => (typeof window !== 'undefined' && window.__fxSlow) || 1   // test hook: slow-motion factor
const PX = 3   // one canvas pixel = 3 CSS pixels
let layer = null
function getLayer() {
  if (layer) return layer
  const cv = document.createElement('canvas')
  cv.className = 'fx-layer'; cv.setAttribute('aria-hidden', 'true')
  const ctx = cv.getContext('2d')
  const size = () => { cv.width = Math.ceil(window.innerWidth / PX); cv.height = Math.ceil(window.innerHeight / PX) }
  size(); window.addEventListener('resize', size)
  document.body.appendChild(cv)
  layer = { cv, ctx, parts: [], raf: 0, last: 0 }
  return layer
}

function frame(now) {
  const L = layer
  const dt = Math.min(0.05, (now - L.last) / 1000 || 0.016) / slow(); L.last = now
  const { ctx, cv } = L
  ctx.clearRect(0, 0, cv.width, cv.height)
  const live = []
  for (const p of L.parts) {
    p.age += dt * 1000
    if (p.age >= p.life) continue
    const k = Math.pow(p.drag, dt * 60)
    p.vx *= k; p.vy = p.vy * k + p.g * dt
    p.x += p.vx * dt; p.y += p.vy * dt
    const t = p.age / p.life
    const cx = Math.floor(p.x / PX), cy = Math.floor(p.y / PX)
    if (cx >= 0 && cy >= 0 && cx < cv.width && cy < cv.height && (1 - t) * p.power > bayer(cx, cy)) {
      ctx.fillStyle = p.colors[Math.min(p.colors.length - 1, Math.floor(t * p.colors.length))]
      ctx.fillRect(cx, cy, p.size, p.size)
    }
    live.push(p)
  }
  L.parts = live
  if (live.length) L.raf = requestAnimationFrame(frame)
  else { L.raf = 0; ctx.clearRect(0, 0, cv.width, cv.height) }
}

function add(parts) {
  const L = getLayer()
  L.parts.push(...parts)
  if (!L.raf) { L.last = performance.now(); L.raf = requestAnimationFrame(frame) }
}

const mk = (x, y, ang, speed, o) => ({
  x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, age: 0,
  life: o.life * rand(0.55, 1), drag: o.drag, g: o.gravity, colors: o.colors, size: o.size, power: o.power ?? 1.15,
})
const defaults = { count: 70, speed: 220, life: 650, drag: 0.93, gravity: 0, size: 1, colors: PALETTES.delivered }

/** A burst from one point. */
export function burst(x, y, opts = {}) {
  if (!fxAllowed()) return
  const o = { ...defaults, spread: Math.PI * 2, angle: 0, radius: 0, ...opts }
  const parts = []
  for (let i = 0; i < o.count; i++) {
    const a = o.angle + (Math.random() - 0.5) * o.spread, r = Math.random() * o.radius
    parts.push(mk(x + Math.cos(a) * r, y + Math.sin(a) * r, a, o.speed * rand(0.2, 1), o))
  }
  add(parts)
}

/** A burst that leaves a rectangle (a card, a row, a number) in every direction. */
export function burstRect(rect, opts = {}) {
  if (!fxAllowed() || !rect) return
  const o = { ...defaults, ...opts }
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2
  const parts = []
  for (let i = 0; i < o.count; i++) {
    const x = rect.left + Math.random() * rect.width, y = rect.top + Math.random() * rect.height
    const a = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 0.9
    parts.push(mk(x, y, a, o.speed * rand(0.25, 1), o))
  }
  add(parts)
}

/** Points along an infinity symbol (lemniscate of Gerono-ish), centred in a rect. */
export function infinityPoints(rect, n) {
  const pts = []
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2
  const a = Math.min(rect.width * 0.42, rect.height * 0.9)
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2, d = 1 + Math.sin(t) ** 2
    pts.push({ x: cx + (a * Math.cos(t)) / d + rand(-9, 9), y: cy + (a * Math.sin(t) * Math.cos(t)) / d * 1.25 + rand(-9, 9), cx, cy })
  }
  return pts
}

/** Sign-in: the infinity bursts into dithered particles that sweep outward. */
export function infinityBurst(rect) {
  if (!fxAllowed()) return
  const parts = []
  const o = { ...defaults, life: 1250, drag: 0.955, size: 1, colors: PALETTES.signin, power: 1.3 }
  for (const p of infinityPoints(rect, 700)) {
    const a = Math.atan2(p.y - p.cy, p.x - p.cx) + (Math.random() - 0.5) * 1.1
    parts.push(mk(p.x, p.y, a, rand(80, 760), o))
  }
  add(parts)
}

// ── Dissolving a whole element through a dither mask ────────────────────────
/** Erase `el` cell by cell (ordered-dither edge) outward from `origin` ('down' sweeps top → bottom). Resolves when it is gone. */
export function dissolve(el, { origin, mode = 'radial', duration = 1100, cell = 8 } = {}) {
  return new Promise((resolve) => {
    if (!el || !fxAllowed()) return resolve()
    const W = el.clientWidth || window.innerWidth, H = el.clientHeight || window.innerHeight
    const cw = Math.ceil(W / cell), ch = Math.ceil(H / cell)
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch
    const ctx = cv.getContext('2d'), img = ctx.createImageData(cw, ch)
    const ox = (origin?.x ?? W / 2) / cell, oy = (origin?.y ?? H / 2) / cell
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(cw - ox, oy), Math.hypot(ox, ch - oy), Math.hypot(cw - ox, ch - oy))
    const s = el.style
    s.maskSize = '100% 100%'; s.webkitMaskSize = '100% 100%'; s.maskRepeat = 'no-repeat'; s.webkitMaskRepeat = 'no-repeat'; s.imageRendering = 'pixelated'
    const t0 = performance.now()
    const step = (now) => {
      const t = Math.min(1, (now - t0) / (duration * slow())), e = t * t * (3 - 2 * t)
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
        const d = mode === 'down' ? y / ch : Math.hypot(x - ox, y - oy) / far
        const gone = e * 1.4 > d + bayer(x, y) * 0.28
        const i = (y * cw + x) * 4
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = gone ? 0 : 255
      }
      ctx.putImageData(img, 0, 0)
      const url = `url(${cv.toDataURL()})`
      s.maskImage = url; s.webkitMaskImage = url
      if (t < 1) requestAnimationFrame(step)
      else { s.opacity = '0'; resolve() }
    }
    requestAnimationFrame(step)
  })
}

// ── Opening a dialog or panel ───────────────────────────────────────────────
/** How long a dialog / panel takes to form out of particles (ms). */
export const OPEN_MS = 520
const CLEAR = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'   // 1×1 transparent: masks the element away completely
const setMask = (el, url) => { el.style.maskImage = url; el.style.webkitMaskImage = url }
const hex = (h) => { const n = parseInt(h.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0 }   // → little-endian ABGR for a Uint32 pixel buffer

/**
 * The element forms out of particles: it is hidden before its first paint (call this from a layout effect), a dithered pixel for every cell
 * flies in from a short way off and lands on its cell, and each landing reveals that cell of the real element. About half a second, no loop, no burst.
 * Does nothing when effects are off. Returns a cancel function (also runs on its own at the end).
 */
export function openReveal(el, { cell = 5 } = {}) {
  if (!el || !fxAllowed() || el.__open) return undefined
  const r = el.getBoundingClientRect()
  if (!r.width || !r.height) return undefined
  const PAD = 30                                                   // the overlay reaches past the element so particles can be seen arriving from outside it
  const cw = Math.ceil(r.width / cell), ch = Math.ceil(r.height / cell), pc = Math.ceil(PAD / cell)
  const OW = cw + pc * 2, OH = ch + pc * 2

  const cv = document.createElement('canvas'); cv.className = 'open-particles'; cv.width = OW; cv.height = OH
  Object.assign(cv.style, { left: `${r.left - pc * cell}px`, top: `${r.top - pc * cell}px`, width: `${OW * cell}px`, height: `${OH * cell}px` })
  document.body.appendChild(cv)
  const ctx = cv.getContext('2d'), img = ctx.createImageData(OW, OH), buf = new Uint32Array(img.data.buffer)

  const light = document.documentElement.dataset.theme === 'light'
  const pal = (light ? ['#6a5cff', '#4f46e5', '#2563eb', '#0ea5e9'] : ['#8f6bff', '#5b6cff', '#3b82f6', '#4dc3ff']).map(hex)
  const flash = light ? hex('#a5b4fc') : hex('#ffffff')

  // one particle per cell, flying to its own cell; the cells nearer the middle (and a dither of noise) land first
  const n = cw * ch
  const arrive = new Float32Array(n), sx = new Float32Array(n), sy = new Float32Array(n), col = new Uint32Array(n)
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = y * cw + x, d = Math.hypot((x - cw / 2) / cw, (y - ch / 2) / ch) / 0.7071
    arrive[i] = 0.12 + 0.76 * Math.min(1, 0.55 * d + 0.45 * bayer(x, y) + Math.random() * 0.12)
    const a = Math.random() * 6.283, dist = (2 + Math.random() * 7)                         // starts 2–9 cells away
    sx[i] = Math.cos(a) * dist; sy[i] = Math.sin(a) * dist
    col[i] = bayer(x, y) < 0.34 ? pal[Math.floor(Math.random() * pal.length)] : 0         // only about a third of the cells carry a visible particle: sparse, not a wall of noise
  }

  const s = el.style
  el.classList.add('fx-opening')
  s.maskSize = '100% 100%'; s.webkitMaskSize = '100% 100%'; s.maskRepeat = 'no-repeat'; s.webkitMaskRepeat = 'no-repeat'; s.imageRendering = 'pixelated'
  setMask(el, `url(${CLEAR})`)
  const mc = document.createElement('canvas'); mc.width = cw; mc.height = ch
  const mx = mc.getContext('2d'), mimg = mx.createImageData(cw, ch)

  let raf = 0, done = false
  const finish = () => {
    if (done) return
    done = true
    cancelAnimationFrame(raf)
    setMask(el, ''); s.maskSize = ''; s.webkitMaskSize = ''; s.maskRepeat = ''; s.webkitMaskRepeat = ''; s.imageRendering = ''
    el.classList.remove('fx-opening'); cv.remove(); delete el.__open
  }
  el.__open = finish

  const t0 = performance.now()
  const step = (now) => {
    const t = Math.min(1, (now - t0) / (OPEN_MS * slow()))
    buf.fill(0)
    for (let i = 0; i < n; i++) {
      const x = i % cw, y = (i / cw) | 0, a = arrive[i], shown = t >= a
      const o = i * 4
      mimg.data[o] = mimg.data[o + 1] = mimg.data[o + 2] = 255; mimg.data[o + 3] = shown ? 255 : 0
      if (!col[i]) continue
      if (shown) {
        if (t - a < 0.05) buf[(y + pc) * OW + x + pc] = flash                    // a bright pixel as each one lands
      } else {
        const p = t / a, k = (1 - p) * (1 - p) * (1 - p)                        // fast at first, settling onto the cell
        const px = Math.round(x + pc + sx[i] * k), py = Math.round(y + pc + sy[i] * k)
        if (px >= 0 && py >= 0 && px < OW && py < OH && (p * 1.15 > bayer(x, y) * 0.6 || p > 0.5)) buf[py * OW + px] = col[i]
      }
    }
    ctx.putImageData(img, 0, 0); mx.putImageData(mimg, 0, 0)
    setMask(el, `url(${mc.toDataURL()})`)
    if (t < 1) raf = requestAnimationFrame(step); else finish()
  }
  raf = requestAnimationFrame(step)
  return finish
}

// ── Still art, drawn once ───────────────────────────────────────────────────
const cells = (cv, px) => ({ cw: Math.ceil(cv.clientWidth / px), ch: Math.ceil(cv.clientHeight / px) })

/** A frozen explosion: dense bright core, streaks, thinning to dust. */
export function drawStillBurst(cv, { colors, seed = 7, px = 4, streaks = 14 } = {}) {
  const { cw, ch } = cells(cv, px)
  if (!cw || !ch) return
  cv.width = cw; cv.height = ch
  const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cw, ch)
  const r = rng(seed), ray = Array.from({ length: streaks }, () => 0.35 + r() * 0.65)
  const R = Math.min(cw, ch) / 2
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const dx = x + 0.5 - cw / 2, dy = y + 0.5 - ch / 2, d = Math.hypot(dx, dy) / R
    if (d > 1.15) continue
    const ang = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * streaks
    const i = Math.floor(ang) % streaks, f = ang - Math.floor(ang)
    const k = ray[i] * (1 - f) + ray[(i + 1) % streaks] * f
    const strength = Math.pow(Math.max(0, 1 - d / (0.35 + 0.8 * k)), 1.35) + (d < 0.16 ? 0.5 : 0)
    if (strength > bayer(x, y)) { ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor(d * colors.length * 0.95))]; ctx.fillRect(x, y, 1, 1) }
  }
}

/** A static dithered gradient: strongest at `from` (0…1 of width/height), thinning towards the opposite corner. */
export function drawGradient(cv, { colors, px = 3, from = [0, 0], reach = 1.1, alpha = 1 } = {}) {
  const { cw, ch } = cells(cv, px)
  if (!cw || !ch) return
  cv.width = cw; cv.height = ch
  const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cw, ch); ctx.globalAlpha = alpha
  const ox = from[0] * cw, oy = from[1] * ch, far = Math.hypot(Math.max(ox, cw - ox), Math.max(oy, ch - oy)) * reach
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const strength = Math.pow(1 - Math.hypot((x - ox) * 0.55, (y - oy) * 1.5) / far, 1.6)
    if (strength > bayer(x, y)) { ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor((1 - strength) * colors.length))]; ctx.fillRect(x, y, 1, 1) }
  }
}

/** Dotted infinity symbol with a travelling glow, for the loading screen. Returns a stop function. */
export function drawLoadingLoop(cv, { colors, px = 4, still = false } = {}) {
  const cw = Math.ceil(cv.clientWidth / px), ch = Math.ceil(cv.clientHeight / px)
  cv.width = cw; cv.height = ch
  const ctx = cv.getContext('2d')
  const a = Math.min(cw * 0.42, ch * 0.9), N = 520
  const pts = Array.from({ length: N }, (_, i) => {
    const t = (i / N) * Math.PI * 2, d = 1 + Math.sin(t) ** 2
    return { x: Math.round(cw / 2 + (a * Math.cos(t)) / d), y: Math.round(ch / 2 + ((a * Math.sin(t) * Math.cos(t)) / d) * 1.25), i }
  })
  let raf = 0
  const draw = (now) => {
    ctx.clearRect(0, 0, cw, ch)
    const head = (now / 1400) % 1
    for (const p of pts) {
      const lead = ((head - p.i / N) % 1 + 1) % 1                  // 0 at the glowing head, → 1 at its tail
      const strength = still ? 0.55 : Math.max(0.12, 1 - lead * 1.25)
      if (strength > bayer(p.x, p.y) * 0.9) { ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor((1 - strength) * colors.length))]; ctx.fillRect(p.x, p.y, 1, 1) }
    }
    if (!still) raf = requestAnimationFrame(draw)
  }
  raf = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(raf)
}
