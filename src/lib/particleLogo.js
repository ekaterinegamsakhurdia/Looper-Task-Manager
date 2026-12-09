// Particle logos for the department cards: the same dithered, cursor-shy particles as the sign-in loop, drawn into a small canvas.
// Every logo is a cloud of particles with a home position; the homes can move (a pen travelling along a curve, an iris breathing, a caret typing),
// the particles drop in from above when the curtain opens, run away from the cursor and spring back, and each cell is shaded through an
// ordered-dither ramp. Pass `still` for one frozen frame (effects off / reduced motion).
import { bayer } from './dither'

const K = 7                                                   // shades per colour ramp
const PX0 = 3                                                 // CSS pixels per cell, like the loop (finer on small cards)
const RADIUS = 20, PUSH = 900, SWIRL = 320, SPRING = 30, DAMP = 0.86, MAXV = 260   // in cells

const mix = (a, b, t) => a + (b - a) * t
const pack = (r, g, b) => ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0
const hexRgb = (h) => { const n = parseInt(String(h).replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }

/** dark → colour → white-hot, K shades (the loop's ramp, in the department's colour) */
export function ramp(hex, light = false) {
  if (light) {   // on a pale card: pale tint → the colour → deep ink, so dense/bright particles read darker
    const b = hexRgb(hex)
    return Uint32Array.from({ length: K }, (_, k) => {
      const f = k / (K - 1)
      const c = f < 0.6 ? b.map((v) => mix(v, 255, 0.62 * (1 - f / 0.6))) : b.map((v, i) => mix(v, [20, 14, 60][i], ((f - 0.6) / 0.4) * 0.62))
      return pack(c[0], c[1], c[2])
    })
  }
  const base = hexRgb(hex), deep = base.map((v, i) => mix(v * 0.22, [30, 20, 90][i], 0.35))
  return Uint32Array.from({ length: K }, (_, k) => {
    const f = k / (K - 1)
    let c = deep.map((d, i) => mix(d, base[i], Math.min(1, f / 0.62)))
    if (f > 0.62) c = c.map((v) => mix(v, 255, ((f - 0.62) / 0.38) * 0.88))
    return pack(Math.min(255, c[0]), Math.min(255, c[1]), Math.min(255, c[2]))
  })
}

// ── shapes ─────────────────────────────────────────────────────────────────
// build() → particles { x, y, g (brightness 0‥1), ... }; pos(p, t, o, ctx) writes the particle's position (o.x, o.y; unit box ±1) and a brightness factor o.s.
const TAU = Math.PI * 2
const R = Math.random
const jit = (a) => (R() - 0.5) * a
const line = (out, x0, y0, x1, y1, n, g, extra = {}, w = 0.012) => { for (let i = 0; i < n; i++) { const u = R(); out.push({ x: mix(x0, x1, u) + jit(w), y: mix(y0, y1, u) + jit(w), g, u, ...extra }) } }
const ring = (out, cx, cy, r, n, g, extra = {}, w = 0.012) => { for (let i = 0; i < n; i++) { const a = R() * TAU; out.push({ x: cx + Math.cos(a) * (r + jit(w)), y: cy + Math.sin(a) * (r + jit(w)), g, a, ...extra }) } }
const box = (out, cx, cy, hw, hh, n, g, extra = {}) => { for (let i = 0; i < n; i++) out.push({ x: cx + jit(hw * 2), y: cy + jit(hh * 2), g, ...extra }) }

const SHAPES = {
  // the pen tool: an S-curve with two handles, anchor squares and a bright point travelling along it
  design() {
    const P0 = [-0.78, 0.52], C1 = [-0.3, -1.0], C2 = [0.28, 1.0], P3 = [0.78, -0.52]
    const bez = (t) => { const a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3; return [a * P0[0] + b * C1[0] + c * C2[0] + d * P3[0], a * P0[1] + b * C1[1] + c * C2[1] + d * P3[1]] }
    const out = []
    for (let i = 0; i < 1100; i++) { const t = R(), [x, y] = bez(t); out.push({ x: x + jit(0.05), y: y + jit(0.05), g: 0.5 + 0.4 * t, kind: 'curve', u: t }) }
    line(out, P0[0], P0[1], C1[0], C1[1], 110, 0.3, { kind: 'handle' }, 0.008); line(out, P3[0], P3[1], C2[0], C2[1], 110, 0.3, { kind: 'handle' }, 0.008)
    ring(out, C1[0], C1[1], 0.075, 55, 0.9, { kind: 'node' }, 0.01); ring(out, C2[0], C2[1], 0.075, 55, 0.9, { kind: 'node' }, 0.01)
    box(out, P0[0], P0[1], 0.045, 0.045, 80, 1, { kind: 'node' }); box(out, P3[0], P3[1], 0.045, 0.045, 80, 1, { kind: 'node' })
    return out
  },
  // a camera iris: six blades round a hexagonal opening that breathes
  production() {
    const out = []
    ring(out, 0, 0, 0.92, 480, 0.35, { kind: 'rim' }, 0.016); ring(out, 0, 0, 0.84, 300, 0.2, { kind: 'rim' }, 0.01)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU
      line(out, 0, 0, 0, 0, 0, 0)
      for (let k = 0; k < 190; k++) out.push({ x: 0, y: 0, g: 0.55 + R() * 0.3, kind: 'blade', i, a, u: R() })
      for (let k = 0; k < 70; k++) out.push({ x: 0, y: 0, g: 0.95, kind: 'edge', i, a, u: R() })
    }
    return out
  },
  // a bullseye with an arrow that lands in it, and rings that ripple outward
  dm() {
    const out = []
    ring(out, 0, 0, 0.86, 380, 0.4, { kind: 'ring' }, 0.014); ring(out, 0, 0, 0.58, 260, 0.6, { kind: 'ring' }, 0.014); ring(out, 0, 0, 0.3, 150, 0.8, { kind: 'ring' }, 0.014)
    for (let i = 0; i < 80; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 0.1; out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, g: 1, kind: 'eye' }) }
    for (let i = 0; i < 340; i++) out.push({ x: 0, y: 0, g: 0.4, kind: 'ripple', a: R() * TAU, k: i % 3, u: R() })
    const d = Math.SQRT1_2
    line(out, 0.04, -0.04, 0.82 * d + 0.2, -0.82 * d - 0.2, 190, 0.95, { kind: 'arrow' }, 0.012)                                   // shaft
    for (let i = 0; i < 3; i++) { const s = 0.62 + i * 0.09; line(out, s * d + 0.15, -s * d - 0.15, s * d + 0.15 + 0.16, -s * d - 0.15 + 0.02, 22, 0.7, { kind: 'arrow' }, 0.01); line(out, s * d + 0.15, -s * d - 0.15, s * d + 0.15 - 0.02, -s * d - 0.15 - 0.16, 22, 0.7, { kind: 'arrow' }, 0.01) }   // fletching
    line(out, 0.04, -0.04, 0.2, -0.04, 16, 1, { kind: 'arrow' }, 0.012); line(out, 0.04, -0.04, 0.04, -0.2, 16, 1, { kind: 'arrow' }, 0.012)   // head
    return out
  },
  // a text caret and three lines that type themselves in
  copy() {
    const out = [], rows = [[-0.86, -0.5, [0.62, 0.36, 0.5]], [-0.86, -0.05, [0.48, 0.6, 0.26]], [-0.86, 0.4, [0.72, 0.34]]]
    rows.forEach(([x0, y, words], li) => {
      let x = x0
      words.forEach((w) => { for (let k = 0; k < Math.round(w * 520); k++) out.push({ x: x + R() * w, y: y + jit(0.13), g: 0.85 + R() * 0.15, kind: 'text', li, ord: 0 }); x += w + 0.1 })
      out.forEach((p) => { if (p.kind === 'text' && p.li === li && p.end === undefined) p.end = x - 0.1 })
    })
    out.forEach((p) => { if (p.kind === 'text') p.ord = p.li + (p.x + 0.86) / (p.end + 0.86 || 1) })
    for (let i = 0; i < 260; i++) out.push({ x: 0, y: 0, g: 1, kind: 'caret', cy: jit(0.34), cx: jit(0.03) })
    out.rows = rows
    return out
  },
}

// where each particle's home is at time t (seconds since the logo started)
const POS = {
  design(p, t, o) {
    o.x = p.x; o.y = p.y; o.s = 1
    if (p.kind === 'curve') { const ph = (t * 0.32) % 1.35, d = (p.u - ph) * 7; o.s = 0.5 + 0.7 * Math.exp(-d * d) }
    else if (p.kind === 'node') o.s = 0.75 + 0.25 * Math.sin(t * 2.2 + p.x * 4)
  },
  production(p, t, o) {
    const rot = t * 0.12, open = 0.3 + 0.13 * Math.sin(t * 0.9)
    o.s = 1
    if (p.kind === 'rim') { o.x = p.x; o.y = p.y; return }
    const a = p.a + rot, ia = a, oa = a + 1.45                         // inner vertex and the outer point its blade edge runs to
    const ix = Math.cos(ia) * open, iy = Math.sin(ia) * open, ox = Math.cos(oa) * 0.88, oy = Math.sin(oa) * 0.88
    if (p.kind === 'edge') { o.x = mix(ix, ox, p.u) + jit(0.01); o.y = mix(iy, oy, p.u) + jit(0.01); return }
    const na = p.a + TAU / 6 + rot, nx = Math.cos(na) * open, ny = Math.sin(na) * open, nox = Math.cos(na + 1.45) * 0.88, noy = Math.sin(na + 1.45) * 0.88   // the blade fills between its edge and the next one
    const w = R(); o.x = mix(mix(ix, ox, p.u), mix(nx, nox, p.u), w * 0.5); o.y = mix(mix(iy, oy, p.u), mix(ny, noy, p.u), w * 0.5); o.s = 0.55
  },
  dm(p, t, o) {
    o.x = p.x; o.y = p.y; o.s = 1
    const land = Math.min(1, t / 1.1), k = (1 - land) ** 2
    if (p.kind === 'arrow') { o.x = p.x + k * 0.9; o.y = p.y - k * 0.9; if (t > 1.1 && t < 1.5) { o.x += jit(0.02) * (1.5 - t); o.y += jit(0.02) * (1.5 - t) } }
    else if (p.kind === 'ripple') { const r = (((t * 0.3 + p.k / 3) % 1)) * 0.98; o.x = Math.cos(p.a) * r; o.y = Math.sin(p.a) * r; o.s = (1 - r / 0.98) * 0.9 * Math.min(1, Math.max(0, (t - 1.0) * 2)) }
    else if (p.kind === 'ring') o.s = 0.8 + 0.2 * Math.sin(t * 2 - Math.hypot(p.x, p.y) * 5)
    else if (p.kind === 'eye') o.s = 0.7 + 0.3 * Math.sin(t * 5)
  },
  copy(p, t, o, ctx) {
    const T = 7.4, c = t % T, typed = Math.min(1, c / 4.6) * ctx.rows.length, fade = c > 6.6 ? Math.max(0, 1 - (c - 6.6) / 0.8) : 1
    o.x = p.x; o.y = p.y; o.s = 1
    if (p.kind === 'text') { const d = typed - p.ord; o.s = (d < 0 ? 0 : Math.min(1, d * 14)) * fade; return }
    const li = Math.min(ctx.rows.length - 1, Math.floor(typed)), row = ctx.rows[li], end = ctx.ends[li]
    const frac = typed >= ctx.rows.length ? 1 : typed - Math.floor(typed), cx = row[0] + frac * (end - row[0])
    o.x = cx + 0.04 + p.cx; o.y = row[1] + p.cy * 0.55 + 0.01
    const blink = c < 5.2 ? 1 : (Math.sin(t * 7) > 0 ? 1 : 0.15)
    o.s = blink * fade
  },
}

/** Letter fallback for departments without a hand-made logo. */
function monogram(letter) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 120
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.font = '700 110px ui-sans-serif, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, 60, 66)
  const d = c.getImageData(0, 0, 120, 120).data, out = []
  for (let y = 0; y < 120; y += 2) for (let x = 0; x < 120; x += 2) if (d[(y * 120 + x) * 4 + 3] > 128) out.push({ x: (x - 60) / 62, y: (y - 60) / 62, g: 0.45 + (1 - y / 120) * 0.5, kind: 'm' })
  return out
}

export const hasLogo = (shape) => !!SHAPES[shape]

/**
 * Draw the logo for `shape` ('design' | 'production' | 'dm' | 'copy' | 'm:X' for a letter) into `cv`. Returns { stop(), hot(on) }.
 * `colors` is [base hex]; `delay` (s) holds the intro back; `still` draws one frame; `pointer` is { current: { x, y } | null } in client px.
 */
export function runLogo(cv, { shape, color = '#8f6bff', delay = 0, still = false, pointer, light = false }) {
  const mono = shape.startsWith('m:')
  const PX = cv.clientWidth > 0 && cv.clientWidth < 230 ? 2 : PX0, kc = PX0 / PX
  const RAD = RADIUS * kc, PU = PUSH * kc, SW = SWIRL * kc, MV = MAXV * kc
  const P = (mono ? monogram(shape.slice(2)) : SHAPES[shape]())
  const N = P.length
  const pos = mono ? (p, t, o) => { o.x = p.x; o.y = p.y; o.s = 1 } : POS[shape]
  const ctxShape = { rows: P.rows, ends: P.rows ? P.rows.map(([x0, , words]) => x0 + words.reduce((s, w) => s + w + 0.1, 0) - 0.1) : null }
  let pal = ramp(color, light)
  const ctx = cv.getContext('2d')
  let W = 0, H = 0, img, buf, S = 1, cx = 0, cy = 0
  const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), ph = new Float32Array(N)
  const home = { x: 0, y: 0, s: 1 }
  for (let i = 0; i < N; i++) { ph[i] = R() * 6.28; if (!still) { ox[i] = jit(70 * kc); oy[i] = -(40 + R() * 150) * kc } }

  const resize = () => {
    W = Math.max(1, Math.ceil(cv.clientWidth / PX)); H = Math.max(1, Math.ceil(cv.clientHeight / PX))
    cv.width = W; cv.height = H; img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer)
    S = Math.min(W, H) * (shape === 'copy' ? 0.5 : 0.44); cx = W * 0.5; cy = H * 0.5
  }
  const ro = new ResizeObserver(() => { resize(); if (still) draw(1.6, 0.016) }); ro.observe(cv); resize()

  let t = 0, last = 0, raf = 0, heat = 0, hotOn = false, alive = true
  function draw(time, dt) {
    buf.fill(0)
    const rect = cv.getBoundingClientRect(), pt = pointer && pointer.current
    const cur = pt && !still ? { x: (pt.x - rect.left) / PX, y: (pt.y - rect.top) / PX } : null
    const lit = 1 + heat * 0.25, R2 = RAD * RAD, damp = Math.pow(DAMP, dt * 60)
    for (let i = 0; i < N; i++) {
      const p = P[i]
      pos(p, time * (1 + heat * 0.5), home, ctxShape)
      if (!still) {
        if (time >= delay) {
          const hx = cx + home.x * S, hy = cy + home.y * S
          let ax = -ox[i] * SPRING, ay = -oy[i] * SPRING
          if (cur) {
            const dx = hx + ox[i] - cur.x, dy = hy + oy[i] - cur.y, d2 = dx * dx + dy * dy
            if (d2 < R2) { const d = Math.sqrt(d2) || 0.001, q = (1 - d / RAD) ** 2; ax += (dx / d) * q * PU - (dy / d) * q * SW; ay += (dy / d) * q * PU + (dx / d) * q * SW }
          }
          vx[i] = Math.max(-MV, Math.min(MV, (vx[i] + ax * dt) * damp)); vy[i] = Math.max(-MV, Math.min(MV, (vy[i] + ay * dt) * damp))
          ox[i] += vx[i] * dt; oy[i] += vy[i] * dt
        }
      }
      if (time < delay && !still) continue
      const sx = Math.floor(cx + home.x * S + ox[i]), sy = Math.floor(cy + home.y * S + oy[i])
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue
      const disp = Math.min(1, Math.hypot(ox[i], oy[i]) / (RAD * 0.9))
      const tw = 0.9 + 0.1 * Math.sin(time * 2.4 + ph[i])
      let v = (0.3 + 0.62 * p.g) * home.s * tw * lit + disp * 0.5
      v = Math.min(1, Math.max(0, v))
      if (home.s <= 0.02) continue
      const lv = v * (K - 1), lo = Math.floor(lv), idx = lo + (lv - lo > bayer(sx, sy) ? 1 : 0)
      if (idx > 0) buf[sy * W + sx] = pal[Math.min(K - 1, idx)]
    }
    ctx.putImageData(img, 0, 0)
  }

  const frame = (now) => {
    if (!alive) return
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
    heat += ((hotOn ? 1 : 0) - heat) * Math.min(1, dt * 6)
    t += dt
    if (!document.hidden) draw(t, dt)
    raf = requestAnimationFrame(frame)
  }
  if (still) draw(1.6, 0.016); else raf = requestAnimationFrame(frame)

  return { stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect() }, hot(on) { hotOn = on }, setLight(on) { pal = ramp(color, on); if (still) draw(1.6, 0.016) } }
}
