import { useEffect, useRef, useState } from 'react'
import LoopCanvas from './LoopCanvas'
import { fxAllowed } from '../lib/dither'

/**
 * A small window onto the sign-in scene: the same particle loop, cursor-reactive, for empty states and the Reports header.
 * Always on a dark tile (the loop is lit for dark backgrounds). Draws one still frame when effects are off or motion is reduced,
 * and stops drawing while it is off-screen or the tab is hidden.
 */
export default function MiniLoop({ width = 220, height = 120, className = '', label }) {
  const pointer = useRef({ x: 0, y: 0 })
  const [still, setStill] = useState(() => !fxAllowed())

  useEffect(() => {
    const f = () => setStill(!fxAllowed())
    window.addEventListener('looper:fx-pref', f)
    return () => window.removeEventListener('looper:fx-pref', f)
  }, [])

  useEffect(() => {
    if (still) return undefined
    const move = (e) => { pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1 }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [still])

  return (
    <div className={`mini-loop ${className}`.trim()} style={{ width, height }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <LoopCanvas pointer={pointer} still={still} mini />
    </div>
  )
}
