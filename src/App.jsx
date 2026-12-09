import { useEffect, useMemo, useRef, useState } from 'react'
import { BarChart3, Eye, Inbox, LayoutGrid, Layers, LogIn, LogOut, Menu, Radio, Settings, ShieldCheck, Users } from 'lucide-react'
import { supabaseConfigured } from './lib/supabase'
import { BRAND } from './config/brand'
import { alpha, darken } from './lib/color'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DataProvider, useData } from './context/DataContext'
import { Avatar, Modal } from './components/ui'
import LoginForm from './components/LoginForm'
import ThemeToggle from './components/ThemeToggle'
import AuthScene from './components/AuthScene'
import { Cover, DitherArt, FxLayer, FxToggle } from './components/Dither'
import { emitFx } from './lib/dither'
import { morph } from './lib/morph'
import RegisterScreen, { readInviteToken } from './components/RegisterScreen'
import DeptCurtain from './components/DeptCurtain'
import DatabasePage from './pages/DatabasePage'
import SettingsPage from './pages/SettingsPage'
import InboxPage from './pages/InboxPage'
import ReportsPage from './pages/ReportsPage'

const DEPT = 'dept:'
const PAGE_KEY = `${BRAND.slug}:page`
const NAV_KEY = `${BRAND.slug}:nav`

/** Where a person lands after signing in: reports for roles that read them, their department's board, otherwise Tasks. */
function homeFor({ isDeveloper, canViewReports, me, departments }) {
  if (isDeveloper) return 'tasks'
  if (canViewReports) return 'reports'
  if (me?.department && departments.some((d) => d.value === me.department)) return DEPT + me.department
  return 'tasks'
}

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
      <DitherArt tone="danger" seed={11} size={120} label="" />
      <h2>Can't load the data</h2>
      {missing && <p>The database tables don't exist yet (or are from an older version). In Supabase → SQL Editor run, in order: <code>01_schema.sql</code>, <code>02_defaults.sql</code>, <code>03_test_data.sql</code>.</p>}
      {badKey && <p>Supabase rejected the key. Re-copy the <strong>anon / public</strong> key into <code>.env</code> and restart the dev server.</p>}
      <pre>{message}</pre>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>
    </div></div>
  )
}

/** Shown inside the app when the address in the browser isn't one of ours. */
function NotFound({ path, onHome }) {
  return (
    <div className="center-card">
      <DitherArt seed={3} size={170} />
      <h2>This page doesn't exist</h2>
      <p className="muted-note">There is nothing at <code>{path}</code>. Your dashboard is one click away.</p>
      <button className="btn btn-primary" onClick={onHome}>Go to my dashboard</button>
    </div>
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

/** The landing page: full-page sign-in. Nothing from the app renders behind it. */
function LoginScreen() {
  const { settings } = useData()
  return (
    <AuthScene org={settings.org_name}>
      <h2>Welcome back</h2>
      <p className="muted-note">Sign in with your work email to open your dashboard.</p>
      <LoginForm />
      <p className="as-foot">New here? Open the registration link your developer sent you.</p>
    </AuthScene>
  )
}

function NoAccessScreen() {
  const { email, signOut } = useAuth()
  const { settings } = useData()
  return (
    <AuthScene org={settings.org_name}>
      <h2>No access yet</h2>
      <p className="muted-note"><strong>{email}</strong> is signed in, but this email is not on the team list (or the person is inactive). Ask a developer to add you under Customize → Team.</p>
      <button className="btn btn-primary" onClick={signOut}><LogOut size={14} /> Sign out</button>
    </AuthScene>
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
  const { status, settings, toasts, employees, meId, me, setViewingAs, access, lockedToSession, unreadCount, canViewReports, getOptions, db, isDeveloper, impersonating } = useData()   // isDeveloper here = acting as the developer (false while viewing as someone)
  const { email, isDeveloper: realDev, signOut, recovery, ready } = useAuth()
  const [page, setPage] = useState(() => { try { return localStorage.getItem(PAGE_KEY) || null } catch { return null } })   // null = not landed yet
  const [login, setLogin] = useState(false)
  const [curtain, setCurtain] = useState(false)   // the department picker
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const path = window.location.pathname.slice(base.length).replace(/\/+$/, '')
  const [lost, setLost] = useState(path !== '' && path !== '/index.html')
  const [flow, setFlow] = useState(false)   // true from the sign-in page until the app has appeared (so the reveal plays after signing in)
  const [inviteToken, setInviteToken] = useState(readInviteToken)   // set while someone is using a registration link
  // The menu is hidden until opened. On a wide screen it slides in from the left and pushes the page to the right (and remembers that);
  // on a narrow screen it is a drawer over the page that closes after you choose something.
  const narrow = () => window.innerWidth < 900
  const [navOpen, setNavOpen] = useState(() => { try { return !narrow() && localStorage.getItem(NAV_KEY) === 'open' } catch { return false } })
  const deptCounts = useMemo(() => { const c = {}; for (const t of db?.tasks || []) if (t.department) c[t.department] = (c[t.department] || 0) + 1; return c }, [db?.tasks])
  const go = (id) => { if (narrow()) setNavOpen(false); morph(() => { setPage(id); try { localStorage.setItem(PAGE_KEY, id) } catch { /* ignore */ } }) }
  useEffect(() => { try { if (!narrow()) localStorage.setItem(NAV_KEY, navOpen ? 'open' : 'closed') } catch { /* ignore */ } }, [navOpen])
  useEffect(() => {
    if (!navOpen) return undefined
    const k = (e) => { if (e.key === 'Escape' && narrow()) setNavOpen(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [navOpen])
  const departments = getOptions('department')

  useEffect(() => {
    const r = document.documentElement.style
    r.setProperty('--violet', settings.accent)
    r.setProperty('--violet-hover', darken(settings.accent))
    r.setProperty('--violet-soft', alpha(settings.accent, 0.15))
    document.title = `${unreadCount > 0 ? `(${unreadCount}) ` : ''}${settings.app_name}`
  }, [settings.accent, settings.app_name, unreadCount])

  // Stable object so the scoped page doesn't recompute on every render.
  const landing = page || homeFor({ isDeveloper, canViewReports, me, departments })   // before the first redirect has been stored
  const scope = useMemo(() => (landing.startsWith(DEPT) ? { prop: 'department', value: landing.slice(DEPT.length) } : null), [landing])

  // Signing out forgets the last page; signing in lands on the person's own dashboard (a reload keeps where they were).
  useEffect(() => {
    if (access === 'login' || access === 'noaccess') { setPage(null); try { localStorage.removeItem(PAGE_KEY) } catch { /* ignore */ } }
  }, [access])
  useEffect(() => {
    if (access !== 'ok' || page || status.loading) return
    const home = homeFor({ isDeveloper, canViewReports, me, departments })
    setPage(home); try { localStorage.setItem(PAGE_KEY, home) } catch { /* ignore */ }
  }, [access, page, status.loading, isDeveloper, canViewReports, me, departments])

  // Switching who the developer is viewing as lands on that person's own home page, like signing in as them.
  const actor = useRef(null)
  useEffect(() => {
    if (access !== 'ok' || status.loading) return
    const key = `${meId || ''}|${impersonating}`
    if (actor.current === null) { actor.current = key; return }
    if (actor.current === key) return
    actor.current = key
    const home = homeFor({ isDeveloper, canViewReports, me, departments })
    setPage(home); try { localStorage.setItem(PAGE_KEY, home) } catch { /* ignore */ }
  }, [access, status.loading, meId, impersonating, isDeveloper, canViewReports, me, departments])

  useEffect(() => { if (access === 'login' && ready) setFlow(true) }, [access, ready])

  if (status.error) return <ErrorScreen message={status.error} />
  if (inviteToken && access !== 'ok') return <RegisterScreen token={inviteToken} onDone={() => setInviteToken(null)} />
  if (access === 'noaccess' && ready && !status.loading) return <NoAccessScreen />   // (not while the team list is still loading)
  const appReady = ready && !status.loading && access === 'ok'
  // What covers the app: the sign-in page (kept until the app is ready, so signing in can burst open) or the loading screen.
  const coverKind = appReady ? null : (flow || (ready && !status.loading && access === 'login')) ? 'login' : 'loading'
  const cover = <Cover kind={coverKind} renderLogin={() => <LoginScreen />} onGone={() => { setFlow(false); emitFx('logo') }} />
  if (!appReady) return <>{null}{cover}</>

  const nav = [
    { id: 'inbox', label: 'Inbox', Icon: Inbox, badge: unreadCount },
    { id: 'tasks', label: 'Tasks', Icon: LayoutGrid },
    { id: 'clients', label: 'Clients', Icon: Users },
    { id: 'campaigns', label: 'Ad Ops', Icon: Radio },
    ...(canViewReports ? [{ id: 'reports', label: 'Reports', Icon: BarChart3 }] : []),
    ...(isDeveloper ? [{ id: 'settings', label: 'Customize', Icon: Settings }] : []),
  ]
  const known = nav.some((n) => n.id === landing) || (scope && departments.some((d) => d.value === scope.value))
  const current = known ? landing : 'tasks'      // a page the person can't open (e.g. Customize after switching accounts) falls back to Tasks
  const currentScope = current.startsWith(DEPT) ? scope : null
  const roleLabel = me?.role ? ` · ${me.role}` : ''

  return (<>
    <div className={`app-shell${navOpen ? ' nav-open' : ''}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      {navOpen && <div className="nav-scrim" onClick={() => setNavOpen(false)} />}
      <aside id="sidebar" className="sidebar">
        <Brand settings={settings} />
        <nav className="sidebar-nav" aria-label="Main">
          {nav.map(({ id, label, Icon, badge }) => (
            <button key={id} className={`nav-item${current === id ? ' active' : ''}`} onClick={() => go(id)}>
              <Icon size={15} />{label}{badge > 0 && <span className="nav-badge" aria-label={`${badge} unread`}>{badge > 99 ? '99+' : badge}</span>}</button>))}
          {departments.length > 0 && (
            <button className={`nav-item${currentScope ? ' active' : ''}`} aria-haspopup="dialog" aria-expanded={curtain} data-curtain-open onClick={() => { if (narrow()) setNavOpen(false); setCurtain(true) }}>
              <Layers size={15} />Department boards{currentScope && <span className="nav-sub">{currentScope.value}</span>}</button>)}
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
                {me && !impersonating && <Avatar name={me.full_name} size={22} />}
                <span className="acct-text"><strong>{me && !impersonating ? me.full_name : (realDev ? 'Developer' : email)}</strong>
                  <small>{realDev && <ShieldCheck size={11} />}{impersonating ? `Viewing as ${me.full_name.split(' ')[0]}` : realDev ? `Developer${roleLabel}` : (me?.role || '')}</small></span>
              </span>
              <FxToggle />
              <button className="icon-btn" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut size={14} /></button>
            </div>
          ) : (
            <button className="btn btn-ghost full" onClick={() => setLogin(true)}><LogIn size={14} /> Sign in</button>)}
        </div>
      </aside>

      <div className="shell-main">
      <header className="topbar">
        <button className="icon-btn menu-btn" aria-label={navOpen ? 'Close menu' : 'Open menu'} aria-expanded={navOpen} aria-controls="sidebar" onClick={() => setNavOpen((o) => !o)}><Menu size={18} /></button>
        <div className="topbar-brand"><span className="topbar-mark">{settings.logo_text}</span><strong>{settings.org_name}</strong></div>
      </header>
      {impersonating && me && (
        <div className="viewing-bar" role="status">
          <Eye size={14} /><span>Viewing as <strong>{me.full_name}</strong>{me.role ? ` · ${me.role}` : ''}. You see what they see; developer tools are off.</span>
          <button className="btn btn-ghost sm" onClick={() => setViewingAs(null)}>Back to developer</button>
        </div>)}
      <main id="main" className="main-area" tabIndex={-1}><div className="page-body">
        {lost ? <NotFound path={path} onHome={() => { window.history.replaceState({}, '', `${base}/`); setLost(false) }} />
          : current === 'settings' ? <SettingsPage onSignIn={() => setLogin(true)} />
          : current === 'inbox' ? <InboxPage />
          : current === 'reports' ? <ReportsPage />
          : currentScope ? <DatabasePage key={current} entity="tasks" scope={currentScope} />
          : <DatabasePage key={current} entity={current} />}
      </div></main>
      </div>

      {login && <Modal title="Sign in" onClose={() => setLogin(false)} width={380}><LoginForm onDone={() => setLogin(false)} onCancel={() => setLogin(false)} /></Modal>}
      {recovery && <NewPasswordModal />}
      <div className="toasts" role="status" aria-live="polite">{toasts.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>)}</div>
      <FxLayer />
      {curtain && <DeptCurtain departments={departments} counts={deptCounts} current={currentScope?.value} onClose={() => setCurtain(false)} onPick={(v) => { setCurtain(false); go(DEPT + v) }} />}
    </div>
    {cover}
  </>)
}

export default function App() {
  if (!supabaseConfigured) return <SetupScreen />
  return <AuthProvider><DataProvider><Shell /></DataProvider></AuthProvider>
}
