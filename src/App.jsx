import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Inbox, LayoutGrid, LogIn, LogOut, Radio, Settings, ShieldCheck, Users } from 'lucide-react'
import { supabaseConfigured } from './lib/supabase'
import { BRAND } from './config/brand'
import { alpha, darken } from './lib/color'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DataProvider, useData } from './context/DataContext'
import { Avatar, Modal } from './components/ui'
import LoginForm from './components/LoginForm'
import ThemeToggle from './components/ThemeToggle'
import RegisterScreen, { readInviteToken } from './components/RegisterScreen'
import DatabasePage from './pages/DatabasePage'
import SettingsPage from './pages/SettingsPage'
import InboxPage from './pages/InboxPage'
import ReportsPage from './pages/ReportsPage'

const DEPT = 'dept:'

function SetupScreen() {
  return (
    <div className="center-screen"><div className="center-card left">
      <h2>One more step: connect Supabase</h2>
      <p>Create a file named <code>.env</code> next to <code>package.json</code> with:</p>
      <pre>{`VITE_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-public-key`}</pre>
      <p className="muted-note">Both values are in Supabase → Project Settings → API Keys / Data API. Then restart <code>npm run dev</code>.</p>
    </div></div>
  )
}

function ErrorScreen({ message }) {
  const missing = /schema cache|does not exist|relation|Could not find/i.test(message)
  const badKey = /api key|jwt/i.test(message)
  return (
    <div className="center-screen"><div className="center-card left">
      <h2>Can't load the data</h2>
      {missing && <p>The database tables don't exist yet (or are from an older version). In Supabase → SQL Editor run, in order: <code>01_schema.sql</code>, <code>02_defaults.sql</code>, <code>03_test_data.sql</code>.</p>}
      {badKey && <p>Supabase rejected the key. Re-copy the <strong>anon / public</strong> key into <code>.env</code> and restart the dev server.</p>}
      <pre>{message}</pre>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>
    </div></div>
  )
}

function Brand({ settings }) {
  return (
    <div className="sidebar-logo">
      <div className="logo-mark">{settings.logo_text}</div>
      <div><div className="logo-name">{settings.app_name}</div><div className="logo-org">{settings.org_name}</div></div>
    </div>
  )
}

/** Full-page sign-in, shown while "Require sign-in" is on. */
function LoginScreen() {
  const { settings } = useData()
  return (
    <div className="center-screen"><ThemeToggle className="corner" /><div className="center-card left login-card">
      <Brand settings={settings} />
      <h2>Sign in</h2>
      <p className="muted-note">Use your work email and password. New here? Open the registration link your developer sent you.</p>
      <LoginForm />
    </div></div>
  )
}

function NoAccessScreen() {
  const { email, signOut } = useAuth()
  const { settings } = useData()
  return (
    <div className="center-screen"><div className="center-card login-card">
      <Brand settings={settings} />
      <h2>No access yet</h2>
      <p className="muted-note"><strong>{email}</strong> is signed in, but this email is not on the team list (or the person is inactive). Ask a developer to add you under Customize → Team.</p>
      <button className="btn btn-primary" onClick={signOut}><LogOut size={14} /> Sign out</button>
    </div></div>
  )
}

/** Shown after following a "reset password" email. */
function NewPasswordModal() {
  const { setPassword } = useAuth()
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (pw.length < 8) return setError('Use at least 8 characters.')
    const { error: err } = await setPassword(pw)
    if (err) setError(err.message)
  }
  return (
    <Modal title="Choose a new password" onClose={() => {}} width={380}>
      <form onSubmit={submit}>
        <div className="field"><label>New password</label>
          <input className="form-input" type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></div>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions"><button className="btn btn-primary" disabled={!pw}>Save password</button></div>
      </form>
    </Modal>
  )
}

function Shell() {
  const { status, settings, toasts, employees, meId, me, setViewingAs, access, lockedToSession, unreadCount, canViewReports, getOptions } = useData()
  const { email, isDeveloper, signOut, recovery, ready } = useAuth()
  const [page, setPage] = useState(() => { try { return localStorage.getItem(`${BRAND.slug}:page`) || 'tasks' } catch { return 'tasks' } })
  const [login, setLogin] = useState(false)
  const [inviteToken, setInviteToken] = useState(readInviteToken)   // set while someone is using a registration link
  const go = (id) => { setPage(id); try { localStorage.setItem(`${BRAND.slug}:page`, id) } catch { /* ignore */ } }
  const departments = getOptions('department')

  useEffect(() => {
    const r = document.documentElement.style
    r.setProperty('--violet', settings.accent)
    r.setProperty('--violet-hover', darken(settings.accent))
    r.setProperty('--violet-soft', alpha(settings.accent, 0.15))
    document.title = `${unreadCount > 0 ? `(${unreadCount}) ` : ''}${settings.app_name}`
  }, [settings.accent, settings.app_name, unreadCount])

  // Stable object so the scoped page doesn't recompute on every render.
  const scope = useMemo(() => (page.startsWith(DEPT) ? { prop: 'department', value: page.slice(DEPT.length) } : null), [page])

  if (status.error) return <ErrorScreen message={status.error} />
  if (!ready || status.loading || access === 'checking') return <div className="center-screen"><div className="muted-note">Loading…</div></div>
  if (inviteToken && access !== 'ok') return <RegisterScreen token={inviteToken} onDone={() => setInviteToken(null)} />
  if (access === 'login') return <LoginScreen />
  if (access === 'noaccess') return <NoAccessScreen />

  const nav = [
    { id: 'inbox', label: 'Inbox', Icon: Inbox, badge: unreadCount },
    { id: 'tasks', label: 'Tasks', Icon: LayoutGrid },
    { id: 'clients', label: 'Clients', Icon: Users },
    { id: 'campaigns', label: 'Ad Ops', Icon: Radio },
    ...(canViewReports ? [{ id: 'reports', label: 'Reports', Icon: BarChart3 }] : []),
    ...(isDeveloper ? [{ id: 'settings', label: 'Customize', Icon: Settings }] : []),
  ]
  const known = nav.some((n) => n.id === page) || (scope && departments.some((d) => d.value === scope.value))
  const current = known ? page : 'tasks'      // a page the person can't open (e.g. Customize after switching accounts) falls back to Tasks
  const currentScope = current.startsWith(DEPT) ? scope : null
  const roleLabel = me?.role ? ` · ${me.role}` : ''

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand settings={settings} />
        <nav className="sidebar-nav" aria-label="Main">
          {nav.map(({ id, label, Icon, badge }) => (
            <button key={id} className={`nav-item${current === id ? ' active' : ''}`} onClick={() => go(id)}>
              <Icon size={15} />{label}{badge > 0 && <span className="nav-badge" aria-label={`${badge} unread`}>{badge > 99 ? '99+' : badge}</span>}</button>))}
          {departments.length > 0 && <div className="nav-section">Department boards</div>}
          {departments.map((d) => (
            <button key={d.value} className={`nav-item sub${current === DEPT + d.value ? ' active' : ''}`} onClick={() => go(DEPT + d.value)}>
              <span className="nav-dot" style={{ background: d.color }} />{d.value}</button>))}
        </nav>
        <div className="sidebar-foot">
          <ThemeToggle />
          {!lockedToSession && (
            <label className="viewing-as">Viewing as
              <select value={meId || 'none'} onChange={(e) => setViewingAs(e.target.value === 'none' ? null : e.target.value)}>
                <option value="none">Nobody (everyone)</option>
                {employees.filter((e) => e.active !== false).map((e) => <option key={e.id} value={e.id}>{e.full_name}{e.role ? ` · ${e.role}` : ''}</option>)}
              </select>
            </label>)}
          {email ? (
            <div className="acct">
              <span className="acct-who" title={email}>
                {me && <Avatar name={me.full_name} size={22} />}
                <span className="acct-text"><strong>{me ? me.full_name : (isDeveloper ? 'Developer' : email)}</strong>
                  <small>{isDeveloper && <ShieldCheck size={11} />}{isDeveloper ? `Developer${roleLabel}` : (me?.role || '')}</small></span>
              </span>
              <button className="icon-btn" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut size={14} /></button>
            </div>
          ) : (
            <button className="btn btn-ghost full" onClick={() => setLogin(true)}><LogIn size={14} /> Sign in</button>)}
        </div>
      </aside>

      <main className="main-area"><div className="page-body">
        {current === 'settings' ? <SettingsPage onSignIn={() => setLogin(true)} />
          : current === 'inbox' ? <InboxPage />
          : current === 'reports' ? <ReportsPage />
          : currentScope ? <DatabasePage key={current} entity="tasks" scope={currentScope} />
          : <DatabasePage key={current} entity={current} />}
      </div></main>

      {login && <Modal title="Sign in" onClose={() => setLogin(false)} width={380}><LoginForm onDone={() => setLogin(false)} onCancel={() => setLogin(false)} /></Modal>}
      {recovery && <NewPasswordModal />}
      <div className="toasts">{toasts.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>)}</div>
    </div>
  )
}

export default function App() {
  if (!supabaseConfigured) return <SetupScreen />
  return <AuthProvider><DataProvider><Shell /></DataProvider></AuthProvider>
}
