import { useLayoutEffect, useRef } from 'react'
import { openReveal } from '../lib/dither'

/** Opening effect for a dialog or panel: it is hidden before its first paint, the particle loop assembles over it and the content dithers in. Off with the sparkle switch / reduced motion. */
export function useOpenFx(ref) {
  useLayoutEffect(() => (ref.current ? openReveal(ref.current) : undefined), [ref])
}

/** An <aside> that opens with the effect (the half-page task brief and the record drawers). */
export function OpenAside({ children, ...props }) {
  const ref = useRef(null)
  useOpenFx(ref)
  return <aside ref={ref} {...props}>{children}</aside>
}
