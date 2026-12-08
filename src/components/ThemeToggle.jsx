import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../lib/theme'

const OPTIONS = [['light', 'Light', Sun], ['system', 'Match system', Monitor], ['dark', 'Dark', Moon]]

/** Three-way switch: Light / Match system / Dark. */
export default function ThemeToggle({ className = '' }) {
  const { pref, setPref } = useTheme()
  return (
    <div className={`theme-toggle ${className}`} role="radiogroup" aria-label="Colour theme">
      {OPTIONS.map(([value, label, Icon]) => (
        <button key={value} type="button" role="radio" aria-checked={pref === value} aria-label={label} title={label}
          className={pref === value ? 'on' : ''} onClick={() => setPref(value)}><Icon size={14} /></button>
      ))}
    </div>
  )
}
