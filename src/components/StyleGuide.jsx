import { useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { Avatar, Switch, Tag } from './ui'
import ThemeToggle from './ThemeToggle'

const SURFACES = ['page', 'surface', 'surface2', 'surface3']
const TEXTS = [['text', 'Primary text'], ['text-2', 'Secondary text'], ['muted', 'Muted — captions, labels'], ['dim', 'Dim — placeholders, hints']]
const STATUS = [['ok', 'Delivered'], ['amber', 'Needs attention'], ['danger', 'Overdue'], ['info', 'Info']]
const TYPE = [['3xl', 'Page title'], ['2xl', 'Section title'], ['xl', 'Panel title'], ['lg', 'Large body'], ['md', 'Body — the default'], ['sm', 'Secondary body'], ['xs', 'Smallest allowed — captions']]
const RADII = [['1', 'Keys, inline code'], ['2', 'Buttons, inputs, chips'], ['3', 'Cards on a surface'], ['4', 'Columns, popovers, modals'], ['full', 'Pills, switches, avatars']]
const MOTION = [['1', '120 ms — hover, colour changes'], ['2', '180 ms — switches, menus, slide-ins'], ['3', '280 ms — larger panels']]

const Block = ({ title, note, children }) => (
  <section className="sg-block"><h3>{title}</h3>{note && <p className="muted-note">{note}</p>}{children}</section>)

/** Developer-only reference of every design token and component, in the active theme. */
export default function StyleGuide() {
  const [on, setOn] = useState(true)
  return (
    <div className="sg">
      <div className="sg-intro">
        <p className="muted-note">Everything below is drawn from <code>src/styles/tokens.css</code>. Switch theme to check both. Change a value there and the whole app follows.</p>
        <ThemeToggle />
      </div>

      <Block title="Surfaces" note="Each layer sits one step above the one beneath it.">
        <div className="sg-swatches">{SURFACES.map((s) => <div key={s} className="sg-swatch" style={{ background: `var(--${s})` }}><span>{s}</span></div>)}</div>
      </Block>

      <Block title="Text" note="All four pass 4.5:1 on the surface they are meant for.">
        <div className="sg-stack">{TEXTS.map(([t, l]) => <div key={t} style={{ color: `var(--${t})` }}>{l} <code>--{t}</code></div>)}</div>
      </Block>

      <Block title="Accent and status" note="Fills carry the colour; the matching “-text” token carries readable labels.">
        <div className="sg-row">
          <button className="btn btn-primary"><Plus size={14} /> Primary action</button>
          <button className="btn">Secondary</button>
          <button className="btn btn-ghost">Ghost</button>
          <button className="btn btn-danger"><Trash2 size={14} /> Remove</button>
          <button className="btn btn-primary" disabled>Disabled</button>
        </div>
        <div className="sg-row">
          {STATUS.map(([k, l]) => (
            <span key={k} className="chip" style={{ background: `var(--${k}-soft)`, color: `var(--${k}-text)` }}>{l}</span>))}
          <span className="chip" style={{ background: 'var(--violet-soft)', color: 'var(--violet-text)' }}>Accent</span>
        </div>
      </Block>

      <Block title="Option colours" note="People pick any colour for stages, priorities and types. Backgrounds are tinted; text is mixed toward the page ink in light mode so it stays readable.">
        <div className="sg-row">
          {['#7C5CFC', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#FACC15', '#94A3B8'].map((c) => <Tag key={c} label={c} color={c} />)}
        </div>
      </Block>

      <Block title="Controls">
        <div className="sg-row">
          <input className="form-input" placeholder="Text input" style={{ maxWidth: 220 }} />
          <label className="searchbox"><Search size={14} /><input placeholder="Search…" /></label>
          <Switch checked={on} onChange={setOn} />
          <Avatar name="Looper Agency" size={26} />
        </div>
      </Block>

      <Block title="Type scale" note="Geist for text, Noto Sans Georgian for ქართული, Geist Mono for codes. Nothing is smaller than 12 px.">
        <div className="sg-stack">{TYPE.map(([k, l]) => <div key={k} style={{ fontSize: `var(--fs-${k})` }}>{l} <code>--fs-{k}</code></div>)}</div>
        <div className="sg-stack"><div>ესთი ქართული ტექსტი ასევე იკითხება კარგად — 1234567890</div></div>
      </Block>

      <Block title="Corner radius">
        <div className="sg-row">{RADII.map(([k, l]) => <div key={k} className="sg-radius" style={{ borderRadius: `var(--r-${k})` }}><b>--r-{k}</b><span>{l}</span></div>)}</div>
      </Block>

      <Block title="Elevation and motion">
        <div className="sg-row">
          <div className="sg-elev" style={{ boxShadow: 'var(--lit), var(--shadow-1)' }}>Raised<br /><code>--shadow-1</code></div>
          <div className="sg-elev" style={{ boxShadow: 'var(--lit), var(--shadow)' }}>Floating<br /><code>--shadow</code></div>
        </div>
        <div className="sg-stack">{MOTION.map(([k, l]) => <div key={k}><code>--dur-{k}</code> {l}</div>)}</div>
        <p className="muted-note">All motion is switched off for people whose system asks for reduced motion.</p>
      </Block>
    </div>
  )
}
