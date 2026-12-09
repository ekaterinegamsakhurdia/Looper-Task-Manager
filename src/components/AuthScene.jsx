import { useEffect, useRef } from 'react'
import LoopCanvas from './LoopCanvas'
import { SceneGlow } from './Dither'
import ThemeToggle from './ThemeToggle'
import { useTheme } from '../lib/theme'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Full-screen stage for sign-in and registration: gradient, prism light, grain and the 3D loop,
 * all moving at different depths with the pointer. Follows the theme (dark or light) and has its own theme switch. Nothing from the app renders behind it.
 */
export default function AuthScene({ org = 'Looper Agency', children }) {
  const root = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })
  const still = reduced()
  const { theme } = useTheme()

  useEffect(() => {
    if (still) return undefined
    const el = root.current
    let raf = 0, x = 0, y = 0
    const move = (e) => {
      const t = e.touches?.[0] || e
      pointer.current.x = (t.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (t.clientY / window.innerHeight) * 2 - 1
    }
    const leave = () => { pointer.current.x = 0; pointer.current.y = 0 }
    const tick = () => {                                   // smoothed copy drives the CSS layers
      x += (pointer.current.x - x) * 0.07; y += (pointer.current.y - y) * 0.07
      el.style.setProperty('--px', x.toFixed(4)); el.style.setProperty('--py', y.toFixed(4))
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('touchmove', move); document.removeEventListener('pointerleave', leave) }
  }, [still])

  return (
    <div className="auth-scene" data-theme={theme} ref={root}>
      <div className="as-layer as-glow" />
      <SceneGlow light={theme === 'light'} />
      <div className="as-layer as-blob b1" /><div className="as-layer as-blob b2" /><div className="as-layer as-blob b3" />
      <div className="as-layer as-prism"><i /><i /><i /><i /></div>
      <LoopCanvas pointer={pointer} still={still} light={theme === 'light'} />
      <div className="as-grain" />
      <div className="as-wordmark" aria-hidden="true"><span>{org}</span><i /></div>
      <div className="as-theme"><ThemeToggle /></div>
      <main className="as-main"><div className="as-card login-card">{children}</div></main>
    </div>
  )
}
