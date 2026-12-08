import { useEffect, useRef, useState } from 'react'

/**
 * The hero: a twisting, iridescent ribbon loop in WebGL, plus drifting light specks.
 * Three.js is loaded on demand (this screen only), so the app itself stays light.
 * `pointer` is a shared { x, y } in -1…1 that the scene smooths; the camera, the loop and the lights follow it.
 */
export default function LoopCanvas({ pointer, still }) {
  const host = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let disposed = false, cleanup = () => {}
    ;(async () => {
      try {
        const THREE = await import('three')
        const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
        if (disposed || !host.current) return

        const el = host.current
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
        renderer.toneMapping = THREE.NeutralToneMapping
        renderer.toneMappingExposure = 0.92
        renderer.setClearColor(0x000000, 0)
        el.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        const pmrem = new THREE.PMREMGenerator(renderer)
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
        scene.environment = env

        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
        camera.position.set(0, 0, 9.5)

        // ── the loop: the Looper infinity — a flat, rounded band swept along a figure-8 with one full twist ──
        const A = 2.45, U = 520, V = 40, HW = 0.5, HT = 0.1, TWIST = 1, PHI0 = 0.9
        const sq = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n)            // superellipse: rounded-rectangle section
        const pos3 = new Float32Array(U * V * 3), col3 = new Float32Array(U * V * 3)
        const c0 = new THREE.Color('#0f1570'), c1 = new THREE.Color('#1558dc'), c2 = new THREE.Color('#0fb8ff'), tmp = new THREE.Color()
        for (let i = 0; i < U; i++) {
          const t = (i / U) * Math.PI * 2
          const px = A * Math.cos(t), py = A * 0.6 * Math.sin(2 * t)
          const dx = -A * Math.sin(t), dy = A * 1.2 * Math.cos(2 * t), dl = Math.hypot(dx, dy)
          const T = [dx / dl, dy / dl, 0], Nin = [-T[1], T[0], 0]
          const ph = TWIST * t + PHI0, cp = Math.cos(ph), sp = Math.sin(ph)
          const W = [cp * Nin[0], cp * Nin[1], sp]                              // band width direction (turns once around the loop)
          const N = [T[1] * W[2] - T[2] * W[1], T[2] * W[0] - T[0] * W[2], T[0] * W[1] - T[1] * W[0]]
          // paint: deep blue → bright blue → cyan across the symbol
          const g = Math.min(1, Math.max(0, 0.5 + (px * 0.55 + py * 0.75) / (A * 1.35)))
          if (g < 0.5) tmp.copy(c0).lerp(c1, g * 2); else tmp.copy(c1).lerp(c2, (g - 0.5) * 2)
          for (let j = 0; j < V; j++) {
            const a = (j / V) * Math.PI * 2, cx = sq(Math.cos(a), 3.4), sy = sq(Math.sin(a), 3.4), k = (i * V + j) * 3
            pos3[k] = px + HW * cx * W[0] + HT * sy * N[0]
            pos3[k + 1] = py + HW * cx * W[1] + HT * sy * N[1]
            pos3[k + 2] = HW * cx * W[2] + HT * sy * N[2]
            col3[k] = tmp.r; col3[k + 1] = tmp.g; col3[k + 2] = tmp.b
          }
        }
        const idx = []
        for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {              // indices wrap around both ways → smooth, seamless normals
          const i2 = (i + 1) % U, j2 = (j + 1) % V
          const p = i * V + j, q = i2 * V + j, r = i2 * V + j2, s2 = i * V + j2
          idx.push(p, q, s2, q, r, s2)
        }
        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.BufferAttribute(pos3, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col3, 3))
        geo.setIndex(idx); geo.computeVertexNormals()
        const mat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff, vertexColors: true, metalness: 0.05, roughness: 0.34,
          iridescence: 0.18, iridescenceIOR: 1.5, iridescenceThicknessRange: [150, 520],     // a faint prism sheen
          clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.22,
        })
        const loop = new THREE.Mesh(geo, mat)
        const pivot = new THREE.Group()
        pivot.add(loop)
        scene.add(pivot)

        // light specks at different depths
        const N = 240, pos = new Float32Array(N * 3)
        for (let i = 0; i < N; i++) {
          const r = 3.2 + Math.random() * 6, a = Math.random() * Math.PI * 2, z = (Math.random() - 0.5) * 9
          pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = (Math.random() - 0.5) * 8; pos[i * 3 + 2] = z
        }
        const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
        const dot = document.createElement('canvas'); dot.width = dot.height = 64
        const dc = dot.getContext('2d'), grd = dc.createRadialGradient(32, 32, 0, 32, 32, 32)
        grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
        dc.fillStyle = grd; dc.fillRect(0, 0, 64, 64)
        const dotTex = new THREE.CanvasTexture(dot)
        const specks = new THREE.Points(pg, new THREE.PointsMaterial({ map: dotTex, color: '#d5dcff', size: 0.16, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true }))
        scene.add(specks)

        // coloured lights that chase the pointer, so reflections slide across the ribbon
        const lights = [['#ff6fd8', 28], ['#52d8ff', 48], ['#9ab8ff', 14]].map(([c, i]) => {
          const l = new THREE.PointLight(c, i, 24, 1.6); scene.add(l); return l
        })

        let w = 1, h = 1
        const resize = () => {
          w = el.clientWidth || 1; h = el.clientHeight || 1
          renderer.setSize(w, h, false)
          renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'
          camera.aspect = w / h
          const wide = w >= 900
          // keep the whole loop in view whatever the screen shape (width needed ≈ 7.4 units)
          camera.position.z = Math.max(wide ? 11.8 : 13, 7.4 / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect))
          // shift the loop to the left on wide screens (the form sits right), up on phones
          camera.setViewOffset(w, h, wide ? w * 0.17 : 0, wide ? 0 : h * 0.24, w, h)
          camera.updateProjectionMatrix()
          if (still) draw(0)
        }

        const sm = { x: 0, y: 0 }
        const draw = (t) => {
          const idleX = still ? 0 : Math.sin(t * 0.00023) * 0.22, idleY = still ? 0 : Math.cos(t * 0.00031) * 0.16
          const tx = (pointer.current.x + idleX), ty = (pointer.current.y + idleY)
          sm.x += (tx - sm.x) * 0.06; sm.y += (ty - sm.y) * 0.06
          const sway = still ? 0 : Math.sin(t * 0.00042) * 0.3, bob = still ? 0 : Math.sin(t * 0.0003) * 0.08
          pivot.rotation.set(-0.3 + sm.y * 0.45 + bob, -0.5 + sway + sm.x * 0.75, 0.62 + sm.x * 0.1)
          specks.rotation.y = still ? 0 : t * 0.00005
          camera.position.x = sm.x * 0.9; camera.position.y = -sm.y * 0.6
          camera.lookAt(0, 0, 0)
          lights[0].position.set(-4 + sm.x * 5, 3 - sm.y * 4, 5)
          lights[1].position.set(4 - sm.x * 4, -3 + sm.y * 3, 4)
          lights[2].position.set(0 + sm.x * 3, 4, -3 + sm.y * 2)
          renderer.render(scene, camera)
        }

        const ro = new ResizeObserver(resize); ro.observe(el); resize()
        let raf = 0
        if (!still) { const tick = (t) => { draw(t); raf = requestAnimationFrame(tick) }; raf = requestAnimationFrame(tick) } else draw(0)
        el.dataset.ready = '1'

        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect()
          geo.dispose(); mat.dispose(); pg.dispose(); specks.material.dispose(); dotTex.dispose()
          env.dispose(); pmrem.dispose(); renderer.dispose()
          renderer.domElement.remove()
        }
      } catch (err) {
        console.warn('3D loop unavailable, showing the flat version.', err)
        if (!disposed) setFailed(true)
      }
    })()
    return () => { disposed = true; cleanup() }
  }, [pointer, still])

  return (
    <div className="loop-stage" ref={host} aria-hidden="true">
      {failed && <div className="loop-fallback"><i /><i /><i /></div>}
    </div>
  )
}
