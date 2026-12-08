import { DitherArt } from '../components/Dither'
import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowRightCircle, AtSign, Check, CheckCheck, Inbox, MessageCircle, UserPlus } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Avatar } from '../components/ui'
import { RichText } from '../components/Mentions'
import RecordDrawer from '../components/RecordDrawer'

const TYPES = {
  mention:   { Icon: AtSign,           tone: 'violet' },
  assigned:  { Icon: UserPlus,         tone: 'blue' },
  comment:   { Icon: MessageCircle,    tone: 'muted' },
  bounce:    { Icon: AlertTriangle,    tone: 'red' },
  forwarded: { Icon: ArrowRightCircle, tone: 'green' },
}
const TABS = [['all', 'All'], ['unread', 'Unread'], ['mention', 'Mentions']]

const dayLabel = (iso) => {
  const d = new Date(iso), t = new Date()
  const key = (x) => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`
  const y = new Date(t); y.setDate(t.getDate() - 1)
  if (key(d) === key(t)) return 'Today'
  if (key(d) === key(y)) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: d.getFullYear() === t.getFullYear() ? undefined : 'numeric' })
}
const clock = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

function Headline({ n, actor, title }) {
  const who = <strong>{actor || 'Someone'}</strong>
  const task = <strong className="inbox-task">{title}</strong>
  switch (n.type) {
    case 'mention': return <>{who} mentioned you in {task}</>
    case 'assigned': return <>{who} assigned you to {task}</>
    case 'comment': return <>{who} commented on {task}</>
    case 'bounce': return <>{task} was bounced{n.meta?.bounce_type ? ` (${n.meta.bounce_type})` : ''} by {who}</>
    case 'forwarded': return <>{who} forwarded {task} to <strong>{n.meta?.campaign_name || n.body}</strong></>
    default: return <>{who} · {task}</>
  }
}

/** Personal inbox: mentions, assignments, bounces and forwards — and nothing else. */
export default function InboxPage() {
  const { inbox, meId, me, maps, rows, setRead, markAllRead, unreadCount, loadInbox, access } = useData()
  const [tab, setTab] = useState('all')
  const [openId, setOpenId] = useState(null)
  useEffect(() => { loadInbox() }, [loadInbox])

  const shown = useMemo(() => inbox.filter((n) => tab === 'all' || (tab === 'unread' ? !n.read_at : n.type === tab)), [inbox, tab])
  const groups = useMemo(() => {
    const out = []
    for (const n of shown) {
      const label = dayLabel(n.created_at)
      const g = out.at(-1)
      if (g && g.label === label) g.items.push(n); else out.push({ label, items: [n] })
    }
    return out
  }, [shown])
  const openTask = openId ? rows.tasks.find((t) => t.id === openId) : null

  const open = (n) => { if (!n.read_at) setRead([n.id]); if (n.task_id && rows.tasks.some((t) => t.id === n.task_id)) setOpenId(n.task_id) }

  return (
    <div className="inbox-page">
      <div className="page-header">
        <div>
          <div className="page-title">Inbox</div>
          <div className="page-subtitle">{me ? `${me.full_name} · ${unreadCount} unread` : 'Mentions, assignments, bounces and forwards for you'}</div>
        </div>
        <button className="btn btn-ghost" disabled={unreadCount === 0} onClick={markAllRead}><CheckCheck size={14} /> Mark all as read</button>
      </div>

      <div className="tab-bar">
        {TABS.map(([k, l]) => (
          <button key={k} className={`tab-btn${tab === k ? ' active' : ''}`} onClick={() => setTab(k)}>
            {l}{k === 'unread' && unreadCount > 0 && <span className="badge-count">{unreadCount}</span>}</button>))}
      </div>

      {!meId && (
        <div className="notice">
          {access === 'open'
            ? <>Pick who you are under <strong>Viewing as</strong> (bottom of the sidebar) to see your inbox.</>
            : <>Your account is not linked to an employee, so there is no inbox to show.</>}
        </div>)}

      {meId && shown.length === 0 && (
        <div className="empty-state big"><DitherArt seed={tab === 'all' ? 21 : 4} size={120} /><div>{tab === 'all' ? 'Nothing here yet.' : 'Nothing to show in this tab.'}</div>
          <div className="muted-note">You will be notified when someone @mentions you, assigns you a task, bounces your work or forwards a task to your campaign.</div></div>)}

      {groups.map((g) => (
        <section key={g.label} className="inbox-group">
          <h3 className="inbox-day">{g.label}</h3>
          <ul className="inbox-list">
            {g.items.map((n) => {
              const { Icon, tone } = TYPES[n.type] || TYPES.comment
              const actor = n.actor_id ? maps.employees.get(String(n.actor_id)) : null
              const title = maps.tasks.get(String(n.task_id)) || 'a task'
              return (
                <li key={n.id} className={`inbox-item${n.read_at ? '' : ' unread'}`} data-type={n.type}>
                  <button className="inbox-main" onClick={() => open(n)}>
                    <span className={`inbox-icon ${tone}`}><Icon size={14} /></span>
                    {actor ? <Avatar name={actor} size={26} /> : <span className="avatar-gap" />}
                    <span className="inbox-text">
                      <span className="inbox-head"><Headline n={n} actor={actor} title={title} /></span>
                      {n.body && n.type !== 'assigned' && n.type !== 'forwarded' && <span className="inbox-body"><RichText text={n.body} /></span>}
                    </span>
                    <span className="inbox-time">{clock(n.created_at)}</span>
                    {!n.read_at && <span className="unread-dot" aria-label="Unread" />}
                  </button>
                  <button className="icon-btn inbox-toggle" title={n.read_at ? 'Mark as unread' : 'Mark as read'}
                    aria-label={n.read_at ? 'Mark as unread' : 'Mark as read'} onClick={() => setRead([n.id], !n.read_at)}>
                    <Check size={14} /></button>
                </li>)
            })}
          </ul>
        </section>))}

      {openTask && <RecordDrawer entity="tasks" row={openTask} onClose={() => setOpenId(null)} />}
    </div>
  )
}
