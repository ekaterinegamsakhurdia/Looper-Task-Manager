import { emitFx } from '../lib/dither'
import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowRightCircle, ExternalLink, Link2, MessageCircle, Plus, Send, Undo2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useData } from '../context/DataContext'
import { Avatar, ConfirmButton, SelectField, Tag } from './ui'
import { MentionInput, RichText } from './Mentions'
import { fmtDate } from './Property'

export const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** Hand the finished task over to one of its client's ad campaigns. */
function ForwardPanel({ task }) {
  const { db, forwardTask, maps, settings, getOptions, optionMeta } = useData()
  const campaigns = useMemo(() => db.ad_campaigns.filter((c) => c.client_id === task.client_id), [db.ad_campaigns, task.client_id])
  const current = db.ad_campaigns.find((c) => c.id === task.campaign_id)
  const [target, setTarget] = useState(null)
  const [changing, setChanging] = useState(false)
  const options = campaigns.map((c) => ({ value: c.id, label: c.name, color: optionMeta('campaign_status', c.status)?.color }))
  const stageNote = settings.forward_stage && getOptions('stage').some((o) => o.value === settings.forward_stage)
    ? ` and moves the task to “${settings.forward_stage}”` : ''
  const go = async () => { if (target == null) return; const { error } = await forwardTask(task.id, target); if (!error) { setTarget(null); setChanging(false) } }

  return (
    <section className="drawer-section" aria-label="Forward to ad campaign">
      <h4><ArrowRightCircle size={13} /> Ad campaign</h4>
      {current && !changing ? (
        <div className="forward-card">
          <div className="forward-main">
            <Tag label="Forwarded" color="#10B981" />
            <strong>{current.name}</strong>
            <Tag label={current.status} color={optionMeta('campaign_status', current.status)?.color || '#6B7280'} />
          </div>
          <div className="muted-note">
            {task.forwarded_at ? `Forwarded ${fmtDate(task.forwarded_at)}` : 'Forwarded'}
            {task.forwarded_by ? ` by ${maps.employees.get(String(task.forwarded_by)) || 'someone'}` : ''}. Everything on this task is visible inside the campaign.
          </div>
          <div className="row-gap top">
            <button className="btn btn-ghost sm" onClick={() => { setChanging(true); setTarget(task.campaign_id) }}>Change campaign</button>
            <ConfirmButton className="btn btn-ghost sm danger-text" label="Take back" confirmLabel="Click again to take back" icon={<Undo2 size={12} />}
              onConfirm={() => forwardTask(task.id, null)} />
          </div>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="muted-note">This client has no ad campaigns yet. Create one in <strong>Ad Ops</strong>, then forward the task to it.</div>
      ) : (
        <>
          <div className="row-gap">
            <div className="grow"><SelectField options={options} value={target} onChange={setTarget} clearable={false} placeholder="Choose the ad campaign…" width={360} /></div>
            <button className="btn btn-primary" disabled={target == null || target === task.campaign_id} onClick={go}>
              <ArrowRightCircle size={13} /> {changing ? 'Move' : 'Forward'}</button>
            {changing && <button className="btn btn-ghost" onClick={() => setChanging(false)}>Cancel</button>}
          </div>
          <div className="muted-note top">Marks the task ready to post{stageNote}. The brief, links, revisions and comments go with it.</div>
        </>)}
    </section>
  )
}

/** Links to the finished files (Drive, Frame.io, …) — they travel with the task into the campaign. */
export function AttachmentsPanel({ task }) {
  const { notify, meId } = useData()
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  useEffect(() => {
    let alive = true
    supabase.from('task_attachments').select('*').eq('task_id', task.id).order('created_at', { ascending: true })
      .then(({ data }) => alive && setItems(data || []))
    return () => { alive = false }
  }, [task.id])

  const add = async () => {
    const link = url.trim()
    if (!/^https?:\/\/\S+$/i.test(link)) return notify('Paste a full link starting with https://', 'error')
    let label = name.trim()
    if (!label) { try { label = new URL(link).hostname.replace(/^www\./, '') } catch { label = link } }
    const { data, error } = await supabase.from('task_attachments').insert({ task_id: task.id, file_name: label, file_url: link, uploaded_by: meId }).select().single()
    if (error) return notify(error.message, 'error')
    setItems((l) => [...l, data]); setName(''); setUrl('')
  }
  const remove = async (id) => {
    setItems((l) => l.filter((x) => x.id !== id))
    const { error } = await supabase.from('task_attachments').delete().eq('id', id)
    if (error) notify(error.message, 'error')
  }
  return (
    <section className="drawer-section">
      <h4><Link2 size={13} /> Files &amp; links ({items.length})</h4>
      <ul className="linklist">
        {items.map((a) => (
          <li key={a.id}>
            <a href={a.file_url} target="_blank" rel="noreferrer noopener"><ExternalLink size={12} /> {a.file_name}</a>
            <button className="icon-btn" aria-label={`Remove ${a.file_name}`} onClick={() => remove(a.id)}><X size={13} /></button>
          </li>))}
        {items.length === 0 && <li className="muted-note">No files yet — paste the link to the finished work.</li>}
      </ul>
      <div className="row-gap top">
        <input className="form-input slim" style={{ width: 150 }} placeholder="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} aria-label="Link name" />
        <input className="form-input slim grow" placeholder="https://drive.google.com/…" value={url} onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()} aria-label="Link URL" />
        <button className="btn btn-ghost" onClick={add} disabled={!url.trim()}><Plus size={13} /> Add</button>
      </div>
    </section>
  )
}

function BouncePanel({ task }) {
  const { meId, maps, settings, getOptions, updateRow, insertRow, notify, db } = useData()
  const [bounce, setBounce] = useState(null)       // 'internal' | 'client' | null
  const [note, setNote] = useState('')
  const revisions = useMemo(() => db.revision_log.filter((r) => r.task_id === task.id)
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))), [db.revision_log, task.id])

  const confirmBounce = async () => {
    const internal = bounce === 'internal'
    const stageExists = getOptions('stage').some((o) => o.value === settings.bounce_stage)
    const patch = internal
      ? { bounce_internal: true, rev_internal: (task.rev_internal || 0) + 1 }
      : { bounce_client: true, rev_client: (task.rev_client || 0) + 1 }
    if (stageExists) patch.stage = settings.bounce_stage
    const { error } = await updateRow('tasks', task.id, patch)
    if (error) return
    await insertRow('revision_log', { task_id: task.id, bounce_type: bounce, note: note.trim() || null, logged_by: meId })
    notify(`Bounced (${bounce})${stageExists ? ` → ${settings.bounce_stage}` : ''}`)
    emitFx('bounce', { id: task.id, kind: bounce })
    setBounce(null); setNote('')
  }

  return (
    <section className="drawer-section">
      <h4>Bounce <span className="muted-note">sends the task back for revision and tells the assignees</span></h4>
      <div className="row-gap">
        <button className="btn btn-ghost warn" onClick={() => setBounce(bounce === 'internal' ? null : 'internal')}><AlertTriangle size={13} /> Internal bounce</button>
        <button className="btn btn-ghost amber" onClick={() => setBounce(bounce === 'client' ? null : 'client')}><AlertTriangle size={13} /> Client bounce</button>
      </div>
      {bounce && (
        <div className="row-gap top">
          <input className="form-input slim grow" autoFocus placeholder={`What needs to change? (${bounce} bounce)`} value={note}
            onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && confirmBounce()} />
          <button className="btn btn-primary" onClick={confirmBounce}>Confirm</button>
        </div>)}
      {revisions.length > 0 && (
        <ul className="revlist">
          {revisions.map((r) => (
            <li key={r.id}>
              <span className={`rev-pill ${r.bounce_type}`}>{r.bounce_type}</span>
              <span className="grow">{r.note || <em>No note</em>}</span>
              <span className="muted-note">{maps.employees.get(String(r.logged_by)) || ''} · {when(r.created_at)}</span>
            </li>))}
        </ul>)}
    </section>
  )
}

export function CommentsPanel({ task }) {
  const { meId, maps, notify } = useData()
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  useEffect(() => {
    let alive = true
    supabase.from('task_comments').select('*').eq('task_id', task.id).order('created_at', { ascending: true })
      .then(({ data }) => alive && setComments(data || []))
    const ch = supabase.channel(`task-${task.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'task_comments', filter: `task_id=eq.${task.id}` },
        (p) => setComments((c) => (c.some((x) => x.id === p.new.id) ? c : [...c, p.new])))
      .subscribe()
    return () => { alive = false; supabase.removeChannel(ch) }
  }, [task.id])

  const post = async () => {
    if (!text.trim()) return
    const { data, error } = await supabase.from('task_comments')
      .insert({ task_id: task.id, author_id: meId, body: text.trim() }).select().single()
    if (error) return notify(error.message, 'error')
    setComments((c) => (c.some((x) => x.id === data.id) ? c : [...c, data]))
    setText('')
  }
  return (
    <section className="drawer-section">
      <h4><MessageCircle size={13} /> Comments ({comments.length})</h4>
      <div className="comments">
        {comments.map((c) => {
          const name = maps.employees.get(String(c.author_id)) || 'Guest'
          return (
            <div className="comment" key={c.id}>
              <Avatar name={name} size={24} />
              <div><div className="comment-head"><strong>{name}</strong><span className="muted-note">{when(c.created_at)}</span></div><div className="comment-body"><RichText text={c.body} /></div></div>
            </div>)
        })}
        {comments.length === 0 && <div className="muted-note">No comments yet. Type <strong>@</strong> to mention a teammate — it lands in their inbox.</div>}
      </div>
      <div className="row-gap top">
        <MentionInput value={text} onChange={setText} onSubmit={post} placeholder="Write a comment… use @name to mention" />
        <button className="btn btn-primary" aria-label="Send comment" onClick={post}><Send size={13} /></button>
      </div>
    </section>
  )
}

/** Everything under a task's properties. */
export default function TaskExtras({ task }) {
  return (
    <>
      <ForwardPanel task={task} />
      <AttachmentsPanel task={task} />
      <BouncePanel task={task} />
      <CommentsPanel task={task} />
    </>
  )
}
