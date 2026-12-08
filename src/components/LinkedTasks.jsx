import { useEffect, useMemo, useState } from 'react'
import { ArrowRightCircle, ChevronDown, ChevronRight, ExternalLink, Maximize2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useData } from '../context/DataContext'
import { Avatar, SelectField, Tag } from './ui'
import { RichText } from './Mentions'
import { fmtDate } from './Property'
import { when } from './TaskExtras'

function People({ ids }) {
  const { maps } = useData()
  return <span className="avatars">{(ids || []).map((id) => <Avatar key={id} name={maps.employees.get(String(id)) || '?'} size={20} />)}</span>
}

/** Ad campaign drawer: every task forwarded to this campaign, with ALL of its details. */
export function CampaignTasks({ campaign, onOpenTask }) {
  const { rows, optionMeta, maps, forwardTask, db } = useData()
  const tasks = useMemo(() => rows.tasks.filter((t) => t.campaign_id === campaign.id)
    .sort((a, b) => String(b.forwarded_at || '').localeCompare(String(a.forwarded_at || ''))), [rows.tasks, campaign.id])
  const idsKey = tasks.map((t) => t.id).join(',')
  const [open, setOpen] = useState(() => new Set())
  const [files, setFiles] = useState([])
  const [comments, setComments] = useState([])
  const [pick, setPick] = useState(null)

  useEffect(() => {
    let alive = true
    if (!idsKey) { setFiles([]); setComments([]); return undefined }
    const ids = idsKey.split(',')
    supabase.from('task_attachments').select('*').in('task_id', ids).order('created_at', { ascending: true }).then(({ data }) => alive && setFiles(data || []))
    supabase.from('task_comments').select('*').in('task_id', ids).order('created_at', { ascending: true }).then(({ data }) => alive && setComments(data || []))
    return () => { alive = false }
  }, [idsKey])

  const eligible = useMemo(() => rows.tasks.filter((t) => t.client_id === campaign.client_id && t.campaign_id == null)
    .sort((a, b) => Number(b._complete) - Number(a._complete) || a.title.localeCompare(b.title))
    .map((t) => ({ value: t.id, label: t.title, color: optionMeta('stage', t.stage)?.color })), [rows.tasks, campaign.client_id, optionMeta])

  const toggle = (id) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  return (
    <section className="drawer-section" aria-label="Tasks in this campaign">
      <h4><ArrowRightCircle size={13} /> Ready to post ({tasks.length})
        <span className="muted-note"> tasks forwarded here, with everything that came with them</span></h4>
      {tasks.length === 0 && <div className="muted-note">Nothing forwarded yet. Forward a finished task from its own page, or pick one below.</div>}
      <div className="ltasks">
        {tasks.map((t) => {
          const isOpen = open.has(t.id)
          const revs = db.revision_log.filter((r) => r.task_id === t.id).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
          const tFiles = files.filter((f) => f.task_id === t.id)
          const tComments = comments.filter((c) => c.task_id === t.id)
          return (
            <div className="ltask" key={t.id}>
              <button className="ltask-head" onClick={() => toggle(t.id)} aria-expanded={isOpen}>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span className="ltask-title">{t.title}</span>
                {t.task_type && <Tag label={t.task_type} color={optionMeta('task_type', t.task_type)?.color || '#6B7280'} />}
                <Tag label={t.stage} color={optionMeta('stage', t.stage)?.color || '#6B7280'} />
                <People ids={t.assigned_to} />
              </button>
              {isOpen && (
                <div className="ltask-body">
                  <dl className="ltask-meta">
                    <div><dt>Forwarded</dt><dd>{fmtDate(t.forwarded_at) || '—'}{t.forwarded_by ? ` · ${maps.employees.get(String(t.forwarded_by)) || ''}` : ''}</dd></div>
                    <div><dt>Delivered</dt><dd>{fmtDate(t.delivered_at) || '—'}</dd></div>
                    <div><dt>Department</dt><dd>{t.department || '—'}</dd></div>
                    <div><dt>Internal deadline</dt><dd>{fmtDate(t.internal_deadline) || '—'}</dd></div>
                    <div><dt>Client deadline</dt><dd>{fmtDate(t.deadline) || '—'}</dd></div>
                    <div><dt>Revisions</dt><dd>{t.rev_internal || 0} internal · {t.rev_client || 0} client</dd></div>
                  </dl>
                  <h5>Brief</h5>
                  <div className="prewrap">{t.description || <span className="muted-note">No brief written.</span>}</div>
                  {t.notes && (<><h5>Notes</h5><div className="prewrap">{t.notes}</div></>)}
                  <h5>Files &amp; links ({tFiles.length})</h5>
                  <ul className="linklist">
                    {tFiles.map((f) => <li key={f.id}><a href={f.file_url} target="_blank" rel="noreferrer noopener"><ExternalLink size={12} /> {f.file_name}</a></li>)}
                    {tFiles.length === 0 && <li className="muted-note">No files attached.</li>}
                  </ul>
                  {revs.length > 0 && (
                    <>
                      <h5>Revision history</h5>
                      <ul className="revlist">
                        {revs.map((r) => (
                          <li key={r.id}><span className={`rev-pill ${r.bounce_type}`}>{r.bounce_type}</span><span className="grow">{r.note || <em>No note</em>}</span>
                            <span className="muted-note">{when(r.created_at)}</span></li>))}
                      </ul>
                    </>)}
                  {tComments.length > 0 && (
                    <>
                      <h5>Comments ({tComments.length})</h5>
                      <div className="comments">
                        {tComments.map((c) => {
                          const name = maps.employees.get(String(c.author_id)) || 'Guest'
                          return <div className="comment" key={c.id}><Avatar name={name} size={20} />
                            <div><div className="comment-head"><strong>{name}</strong><span className="muted-note">{when(c.created_at)}</span></div>
                              <div className="comment-body"><RichText text={c.body} /></div></div></div>
                        })}
                      </div>
                    </>)}
                  <div className="row-gap top">
                    <button className="btn btn-ghost sm" onClick={() => onOpenTask(t.id)}><Maximize2 size={12} /> Open task</button>
                    <button className="btn btn-ghost sm danger-text" onClick={() => forwardTask(t.id, null)}>Take back</button>
                  </div>
                </div>)}
            </div>)
        })}
      </div>
      <div className="row-gap top">
        <div className="grow"><SelectField options={eligible} value={pick} onChange={setPick} clearable={false} width={380}
          placeholder={eligible.length ? 'Forward another task of this client…' : 'No other unforwarded tasks for this client'} /></div>
        <button className="btn btn-primary" disabled={pick == null} onClick={async () => { const { error } = await forwardTask(pick, campaign.id); if (!error) setPick(null) }}>
          <ArrowRightCircle size={13} /> Forward here</button>
      </div>
    </section>
  )
}

/** Client drawer: all of the client's tasks at a glance. */
export function ClientTasks({ client, onOpenTask }) {
  const { rows, optionMeta, maps } = useData()
  const tasks = useMemo(() => rows.tasks.filter((t) => t.client_id === client.id)
    .sort((a, b) => Number(a._complete) - Number(b._complete) || String(a.deadline || '9').localeCompare(String(b.deadline || '9'))), [rows.tasks, client.id])
  return (
    <section className="drawer-section" aria-label="Tasks of this client">
      <h4>Tasks ({tasks.length}) <span className="muted-note"> {tasks.filter((t) => !t._complete).length} open</span></h4>
      <div className="ltasks">
        {tasks.map((t) => (
          <button className="ltask-head solo" key={t.id} onClick={() => onOpenTask(t.id)}>
            <span className="ltask-title">{t.title}</span>
            <Tag label={t.stage} color={optionMeta('stage', t.stage)?.color || '#6B7280'} />
            {t.campaign_id != null && <span className="chip">{maps.campaigns.get(String(t.campaign_id))}</span>}
            <People ids={t.assigned_to} />
          </button>))}
        {tasks.length === 0 && <div className="muted-note">No tasks yet for this client.</div>}
      </div>
    </section>
  )
}
