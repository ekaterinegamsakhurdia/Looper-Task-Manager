import { useEffect, useRef } from 'react'
import { bayer } from '../lib/dither'

/**
 * The hero: the Looper infinity as a 3D ribbon made of ~20,000 dithered particles.
 * Every particle has a home on the ribbon's surface; the ribbon turns slowly and follows the pointer.
 * Move the cursor over it and the particles swirl away from it (and glow as they go); when the cursor leaves they spring home.
 * `pointer` is a shared { x, y } in -1…1 (smoothed here) for the parallax. `still` renders one frame (reduced motion).
 * Listens for 'looper:loop-scatter' (sign-in): every particle is flung outward.
 */
const A = 2.45, HW = 0.5, HT = 0.1, PHI0 = 0.9, FOV = 32 * Math.PI / 180
const K = 7                            // shades per colour
const PUSH = 2100, SWIRL = 760, SPRING = 16, DAMP = 0.86, MAXV = 320   // in cells

const sq = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n)
const mix = (a, b, t) => a + (b - a) * t
const pack = (r, g, b) => ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0

// six colour ramps (deep blue → bright blue → cyan across the symbol), each K shades from dark to white-hot
const RAMPS = (() => {
  const c0 = [15, 21, 112], c1 = [21, 88, 220], c2 = [15, 184, 255], violet = [86, 40, 214]
  return Array.from({ length: 6 }, (_, g) => {
    const t = g / 5
    const base = t < 0.5 ? c0.map((v, i) => mix(v, c1[i], t * 2)) : c1.map((v, i) => mix(v, c2[i], (t - 0.5) * 2))
    return Uint32Array.from({ length: K }, (_, k) => {
      const f = k / (K - 1)
      let c = base.map((v) => v * (0.22 + 0.95 * Math.min(1, f / 0.72)))
      if (f < 0.4) c = c.map((v, i) => mix(v, violet[i] * 0.45, (0.4 - f) * 0.55))                    // a prism-ish violet in the shade
      if (f > 0.72) c = c.map((v, i) => mix(v, 255, ((f - 0.72) / 0.28) * 0.9))                       // highlights go white
      return pack(Math.min(255, c[0]), Math.min(255, c[1]), Math.min(255, c[2]))
    })
  })
})()
const DUSTC = [pack(70, 84, 190), pack(120, 140, 255), pack(190, 210, 255), pack(255, 255, 255)]

// the same loop for a light page: deep indigo shadows, vivid blue / cyan body, pale (never white) highlights
const RAMPS_L = (() => {
  const c0 = [52, 30, 170], c1 = [26, 92, 232], c2 = [6, 160, 238], deep = [20, 14, 84], hi = [186, 226, 255]
  return Array.from({ length: 6 }, (_, g) => {
    const t = g / 5
    const base = t < 0.5 ? c0.map((v, i) => mix(v, c1[i], t * 2)) : c1.map((v, i) => mix(v, c2[i], (t - 0.5) * 2))
    return Uint32Array.from({ length: K }, (_, k) => {
      const f = k / (K - 1)
      let c = base.map((v, i) => mix(deep[i], v, Math.min(1, f / 0.62)))
      if (f > 0.62) c = c.map((v, i) => mix(v, hi[i], ((f - 0.62) / 0.38) * 0.72))
      return pack(c[0], c[1], c[2])
    })
  })
})()
const DUSTC_L = [pack(196, 190, 246), pack(150, 150, 240), pack(100, 112, 236), pack(60, 82, 222)]

function buildRibbon(U, V) {
  const N = U * V
  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N)
  const nx = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), grp = new Uint8Array(N)
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < V; j++) {
      const t = ((i + Math.random()) / U) * Math.PI * 2, a = ((j + Math.random()) / V) * Math.PI * 2
      const cx0 = A * Math.cos(t), cy0 = A * 0.6 * Math.sin(2 * t)
      const dx = -A * Math.sin(t), dy = A * 1.2 * Math.cos(2 * t), dl = Math.hypot(dx, dy)
      const Tx = dx / dl, Ty = dy / dl, Nix = -Ty, Niy = Tx
      const ph = t + PHI0, cp = Math.cos(ph), sp = Math.sin(ph)
      const Wx = cp * Nix, Wy = cp * Niy, Wz = sp                                   // band width direction: turns once round the loop
      const Bx = Ty * Wz, By = -Tx * Wz, Bz = Tx * Wy - Ty * Wx                     // band thickness direction (T × W)
      const ca = Math.cos(a), sa = Math.sin(a), u = sq(ca, 3.4), w = sq(sa, 3.4)    // rounded-rectangle section
      const k = i * V + j
      px[k] = cx0 + HW * u * Wx + HT * w * Bx; py[k] = cy0 + HW * u * Wy + HT * w * By; pz[k] = HW * u * Wz + HT * w * Bz
      const gu = Math.sign(ca) * Math.abs(ca) ** (1 - 2 / 3.4) / HW, gw = Math.sign(sa) * Math.abs(sa) ** (1 - 2 / 3.4) / HT   // section normal
      let X = gu * Wx + gw * Bx, Y = gu * Wy + gw * By, Z = gu * Wz + gw * Bz
      const l = Math.hypot(X, Y, Z) || 1
      nx[k] = X / l; ny[k] = Y / l; nz[k] = Z / l
      const g = Math.min(1, Math.max(0, 0.5 + (cx0 * 0.55 + cy0 * 0.75) / (A * 1.35)))
      grp[k] = Math.min(5, Math.floor(g * 6))
    }
  }
  return { px, py, pz, nx, ny, nz, grp }
}

const matMul = (a, b) => {
  const r = new Float32Array(9)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]
  return r
}
const euler = (x, y, z) => {                                                        // three.js 'XYZ' order: R = Rx · Ry · Rz
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z)
  const Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1]
  return matMul(Float32Array.from(Rx), matMul(Float32Array.from(Ry), Float32Array.from(Rz)))
}

const LX = -0.5, LY = 0.6, LZ = 0.7, LL = Math.hypot(LX, LY, LZ)
const L = [LX / LL, LY / LL, LZ / LL]
const Hh = (() => { const x = L[0], y = L[1], z = L[2] + 1, l = Math.hypot(x, y, z); return [x / l, y / l, z / l] })()

export default function LoopCanvas({ pointer, still, mini = false, light = false }) {
  const host = useRef(null)
  const lightRef = useRef(light); lightRef.current = light      // read inside the draw loop, so switching theme recolours the loop without rebuilding it

  useEffect(() => {
    // full size: one canvas cell = 3 CSS px, ~30,000 particles, 380 dust specks. mini (empty states): 2 px cells, ~6,000 particles, no dust, a tighter cursor radius.
    const PX = mini ? 2 : 3, U = mini ? 380 : 900, V = mini ? 16 : 34, N = U * V, DUST = mini ? 0 : 380
    const RADIUS = mini ? 24 : 46
    const el = host.current
    const cv = document.createElement('canvas')
    cv.className = 'loop-canvas'
    el.appendChild(cv)
    const ctx = cv.getContext('2d')
    const R = buildRibbon(U, V)
    const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N)
    const dust = { x: new Float32Array(DUST), y: new Float32Array(DUST), d: new Float32Array(DUST), ph: new Float32Array(DUST), ox: new Float32Array(DUST), oy: new Float32Array(DUST), vx: new Float32Array(DUST), vy: new Float32Array(DUST) }
    let W = 1, H = 1, img, buf, zbuf, cxC = 0, cyC = 0, f = 1, D = 12, wide = true
    let scatterUntil = 0, scattered = false
    const cur = { x: 0, y: 0, active: false }
    const sm = { x: 0, y: 0 }

    const seedDust = () => {
      for (let i = 0; i < DUST; i++) {
        dust.x[i] = Math.random() * W; dust.y[i] = Math.random() * H; dust.d[i] = 0.25 + Math.random() * 0.75; dust.ph[i] = Math.random() * 6.28
      }
    }
    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1
      W = Math.ceil(w / PX); H = Math.ceil(h / PX)
      cv.width = W; cv.height = H
      img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer); zbuf = new Float32Array(W * H)
      wide = w >= 900
      const aspect = w / h
      D = mini ? Math.max(11.5, 7.6 / (2 * Math.tan(FOV / 2) * aspect)) : Math.max(wide ? 13.8 : 13, (wide ? 7.4 : 8.2) / (2 * Math.tan(FOV / 2) * (wide ? aspect : Math.min(aspect, 0.5))))
      f = (H / 2) / Math.tan(FOV / 2)
      if (mini) { cxC = W * 0.5; cyC = H * 0.5 }
      else { cxC = W * (wide ? 0.33 : 0.5); cyC = H * (wide ? 0.43 : 0.16) }           // loop sits left on wide screens (the form is right), high and smaller on phones (wordmark, then the card, below it)
      seedDust()
      if (still) draw(0, 0.016)
    }

    const rectToCells = (e) => {
      const r = cv.getBoundingClientRect()
      cur.x = (e.clientX - r.left) / PX; cur.y = (e.clientY - r.top) / PX; cur.active = true
    }
    const onMove = (e) => rectToCells(e.touches?.[0] || e)
    const off = () => { cur.active = false }
    const onOut = (e) => { if (!e.relatedTarget) cur.active = false }
    const onScatter = () => {
      scattered = true; scatterUntil = performance.now() + 1700
      for (let i = 0; i < N; i++) {
        const a = Math.atan2(-R.py[i], R.px[i]) + (Math.random() - 0.5) * 0.9, sp = 60 + Math.random() * 420
        vx[i] = Math.cos(a) * sp; vy[i] = Math.sin(a) * sp
      }
      for (let i = 0; i < DUST; i++) { const a = Math.random() * 6.28, sp = 40 + Math.random() * 260; dust.vx[i] = Math.cos(a) * sp; dust.vy[i] = Math.sin(a) * sp }
    }
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('touchmove', onMove, { passive: true })
      window.addEventListener('touchend', off); window.addEventListener('blur', off)
      document.addEventListener('pointerleave', off); window.addEventListener('pointerout', onOut)
      if (!mini) window.addEventListener('looper:loop-scatter', onScatter)
    }

    let last = 0
    function draw(t, dt) {
      const idleX = still ? 0 : Math.sin(t * 0.00023) * 0.22, idleY = still ? 0 : Math.cos(t * 0.00031) * 0.16
      sm.x += (pointer.current.x + idleX - sm.x) * 0.06; sm.y += (pointer.current.y + idleY - sm.y) * 0.06
      const sway = still ? 0 : Math.sin(t * 0.00042) * 0.3, bob = still ? 0 : Math.sin(t * 0.0003) * 0.08
      const M = euler(-0.3 + sm.y * 0.45 + bob, -0.5 + sway + sm.x * 0.75, 0.62 + sm.x * 0.1)
      buf.fill(0); zbuf.fill(-1e9)
      const k60 = dt * 60, damp = Math.pow(DAMP, k60), free = scattered && performance.now() < scatterUntil
      const spring = free ? 0 : SPRING, R2 = RADIUS * RADIUS
      const ca = cur.active && !still

      for (let i = 0; i < N; i++) {
        const X = M[0] * R.px[i] + M[1] * R.py[i] + M[2] * R.pz[i]
        const Y = M[3] * R.px[i] + M[4] * R.py[i] + M[5] * R.pz[i]
        const Z = M[6] * R.px[i] + M[7] * R.py[i] + M[8] * R.pz[i]
        const s = f / (D - Z)
        const hx = cxC + X * s, hy = cyC - Y * s

        // the cursor shoves nearby particles away and curls them sideways; a spring pulls them home
        let ax = -ox[i] * spring, ay = -oy[i] * spring
        if (ca) {
          const dx = hx + ox[i] - cur.x, dy = hy + oy[i] - cur.y, d2 = dx * dx + dy * dy
          if (d2 < R2) {
            const d = Math.sqrt(d2) || 0.001, q = 1 - d / RADIUS, q2 = q * q
            ax += (dx / d) * q2 * PUSH - (dy / d) * q2 * SWIRL
            ay += (dy / d) * q2 * PUSH + (dx / d) * q2 * SWIRL
          }
        }
        vx[i] = (vx[i] + ax * dt) * damp; vy[i] = (vy[i] + ay * dt) * damp
        const sp = Math.hypot(vx[i], vy[i]); if (sp > MAXV && !free) { vx[i] *= MAXV / sp; vy[i] *= MAXV / sp }
        ox[i] += vx[i] * dt; oy[i] += vy[i] * dt

        const nX = M[0] * R.nx[i] + M[1] * R.ny[i] + M[2] * R.nz[i]
        const nY = M[3] * R.nx[i] + M[4] * R.ny[i] + M[5] * R.nz[i]
        const nZ = M[6] * R.nx[i] + M[7] * R.ny[i] + M[8] * R.nz[i]
        if (nZ < -0.06) continue                                                      // facing away: hidden
        const sxp = Math.floor(hx + ox[i]), syp = Math.floor(hy + oy[i])
        if (sxp < 0 || syp < 0 || sxp >= W || syp >= H) continue
        const diff = Math.max(0, nX * L[0] + nY * L[1] + nZ * L[2])
        const spec = Math.pow(Math.max(0, nX * Hh[0] + nY * Hh[1] + nZ * Hh[2]), 28) * 0.6
        const fres = (1 - Math.max(0, nZ)) ** 2
        const rim = Math.max(0, nX * 0.7 - nY * 0.3 - nZ * 0.2) * 0.12
        const disp = Math.min(1, Math.hypot(ox[i], oy[i]) / (RADIUS * 0.9))              // displaced particles glow
        let v = (0.27 + 0.6 * diff + spec + 0.3 * fres + rim) * (0.78 + 0.22 * ((Z + 2.4) / 4.8)) + disp * 0.55
        v = Math.min(1, Math.max(0, v))
        const lv = v * (K - 1), lo = Math.floor(lv), idx = lo + (lv - lo > bayer(sxp, syp) ? 1 : 0)
        const p = syp * W + sxp
        if (Z > zbuf[p]) { zbuf[p] = Z; buf[p] = (lightRef.current ? RAMPS_L : RAMPS)[R.grp[i]][Math.min(K - 1, idx)] }
      }

      // dust: faint dithered specks drifting at different depths; they flee the cursor too
      for (let i = 0; i < DUST; i++) {
        const hx = dust.x[i] + sm.x * 14 * dust.d[i] + Math.sin(t * 0.0002 + dust.ph[i]) * 2, hy = dust.y[i] + sm.y * 9 * dust.d[i] + Math.cos(t * 0.00017 + dust.ph[i]) * 2
        let ax = -dust.ox[i] * spring * 0.6, ay = -dust.oy[i] * spring * 0.6
        if (ca) {
          const dx = hx + dust.ox[i] - cur.x, dy = hy + dust.oy[i] - cur.y, d2 = dx * dx + dy * dy
          if (d2 < R2) { const d = Math.sqrt(d2) || 0.001, q = (1 - d / RADIUS) ** 2; ax += (dx / d) * q * PUSH * 0.8 - (dy / d) * q * SWIRL; ay += (dy / d) * q * PUSH * 0.8 + (dx / d) * q * SWIRL }
        }
        dust.vx[i] = (dust.vx[i] + ax * dt) * damp; dust.vy[i] = (dust.vy[i] + ay * dt) * damp
        dust.ox[i] += dust.vx[i] * dt; dust.oy[i] += dust.vy[i] * dt
        const sxp = Math.floor(hx + dust.ox[i]), syp = Math.floor(hy + dust.oy[i])
        if (sxp < 0 || syp < 0 || sxp >= W || syp >= H) continue
        const tw = 0.5 + 0.5 * Math.sin(t * 0.0013 + dust.ph[i] * 3), moved = Math.min(1, Math.hypot(dust.ox[i], dust.oy[i]) / RADIUS)
        const lv = (tw * dust.d[i] * 0.8 + moved * 0.6) * 3.2
        const lo = Math.floor(lv), idx = lo + (lv - lo > bayer(sxp, syp) ? 1 : 0)
        const p = syp * W + sxp
        if (idx > 0 && zbuf[p] < -1e8) buf[p] = (lightRef.current ? DUSTC_L : DUSTC)[Math.min(3, idx - 1)]
      }
      ctx.putImageData(img, 0, 0)
    }

    // test hook: how far (in cells) the particles are, on average, from home
    el.__loop = { displacement: () => { let s = 0; for (let i = 0; i < N; i += 7) s += Math.hypot(ox[i], oy[i]); return s / (N / 7) }, cells: () => [W, H] }

    const ro = new ResizeObserver(resize); ro.observe(el); resize()
    let raf = 0, visible = true
    const io = mini && typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => { visible = e.isIntersecting }) : null
    io?.observe(el)
    const tick = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (!mini || (visible && !document.hidden)) draw(t, dt); raf = requestAnimationFrame(tick) }
    if (still) draw(0, 0.016); else raf = requestAnimationFrame(tick)
    el.dataset.ready = '1'

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io?.disconnect()
      window.removeEventListener('pointermove', onMove); window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', off); window.removeEventListener('blur', off)
      document.removeEventListener('pointerleave', off); window.removeEventListener('pointerout', onOut)
      window.removeEventListener('looper:loop-scatter', onScatter)
      cv.remove(); delete el.__loop
    }
  }, [pointer, still, mini])

  return <div className="loop-stage" ref={host} aria-hidden="true" />
}
