// Morphing navigation: the thing you click turns into the thing it opens.
// Built on the browser's View Transitions API (Chrome, Edge, Safari, Firefox 144+); where it is missing,
// or the person asked their system for reduced motion, the change simply happens instantly.
//
//   morph(() => setOpenId(id), { from: cardElement, dest: '.brief-pane' })   card → panel
//   morph(() => setOpenId(null), { from: '.brief-pane', dest: '[data-row-id="…"]' })   panel → card
//   morph(() => setPage('clients'))                                         page change (cross-fade)
//
// `from` is the element on screen now (Element or selector); `dest` is a selector (or function) for the element
// that should carry the shared name once the change has rendered. The pairing is done with the CSS name "morph".
import { flushSync } from 'react-dom'

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export const canMorph = () => typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && !reduced()

const el = (x) => (typeof x === 'string' ? document.querySelector(x) : (x || null))
const NAME = 'morph'

export function morph(update, { from, dest, kind = 'page' } = {}) {
  if (!canMorph()) { update(); return }
  const root = document.documentElement
  const source = el(from)
  const touched = []
  const name = (node) => { if (node) { node.style.viewTransitionName = NAME; touched.push(node) } }
  root.dataset.vt = source || dest ? 'morph' : kind
  name(source)
  let transition
  try {
    transition = document.startViewTransition(() => {
      if (source) source.style.viewTransitionName = ''          // the old element must not keep the name next to the new one
      flushSync(update)
      name(el(typeof dest === 'function' ? dest() : dest))
    })
  } catch {
    if (source) source.style.viewTransitionName = ''
    update()
    return
  }
  transition.ready?.catch(() => {}); transition.updateCallbackDone?.catch(() => {})     // a transition replaced by a newer one is skipped on purpose
  const done = () => { touched.forEach((n) => { if (n.isConnected) n.style.viewTransitionName = '' }); delete root.dataset.vt }
  transition.finished.then(done, done)
}

/**
 * Switching view (Table / Board / a saved view): everything around the content stays put and the new view comes up from the bottom of the screen
 * behind a diagonal edge until it fills the whole content area. Only the element marked `.view-area` takes part.
 */
export function wipe(update) {
  const area = document.querySelector('.view-area')
  if (!canMorph() || !area) return morph(update)
  const root = document.documentElement
  const NAME_ = 'view-area'
  root.dataset.vt = 'wipe'
  area.style.viewTransitionName = NAME_
  const clear = () => { document.querySelectorAll('.view-area').forEach((n) => { n.style.viewTransitionName = '' }); delete root.dataset.vt }
  let transition
  try {
    transition = document.startViewTransition(() => {
      flushSync(update)
      const now = document.querySelector('.view-area'); if (now) now.style.viewTransitionName = NAME_
    })
  } catch { clear(); update(); return }
  transition.ready?.catch(() => {}); transition.updateCallbackDone?.catch(() => {})
  transition.finished.then(clear, clear)
}

/** Remember where the last click happened so modals can grow out of it (used by <Modal>). */
let last = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY } }, { capture: true, passive: true })
}
export const lastPointer = () => last

/** The button (or other `selector` match) under the last click — a good `from` when the caller wasn't handed the element. */
export const clicked = (selector = 'button') => {
  if (typeof document === 'undefined') return null
  const n = document.elementFromPoint(last.x, last.y)
  return n ? n.closest(selector) : null
}
