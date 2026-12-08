import { useEffect, useSyncExternalStore } from 'react'

// Theme preference: 'system' (default) | 'light' | 'dark'. Stored on this device.
// index.html applies it before the first paint (no flash); this module keeps every toggle in sync afterwards.
const KEY = 'looper:theme'
const mq = () => window.matchMedia('(prefers-color-scheme: light)')

export const readPref = () => { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system' } catch { return 'system' } }
export const resolve = (pref) => (pref === 'system' ? (mq().matches ? 'light' : 'dark') : pref)
export const apply = (pref) => {
  const root = document.documentElement
  root.dataset.theme = resolve(pref)
  root.dataset.themePref = pref
}

let current = readPref()
const listeners = new Set()
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const getSnapshot = () => current

export function setTheme(v) {
  try { v === 'system' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v) } catch { /* private mode */ }
  current = v
  apply(v)
  listeners.forEach((fn) => fn())
}

export function useTheme() {
  const pref = useSyncExternalStore(subscribe, getSnapshot)
  useEffect(() => {
    apply(pref)
    if (pref !== 'system') return undefined
    const m = mq(), on = () => apply('system')
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [pref])
  return { pref, setPref: setTheme, theme: resolve(pref) }
}
