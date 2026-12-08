import { useEffect, useState } from 'react'
import { LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import ThemeToggle from './ThemeToggle'

/** Where an invitation link leads: `/?invite=<token>`. The person sets their own password. */
export const readInviteToken = () => { try { return new URLSearchParams(window.location.search).get('invite') } catch { return null } }
export const clearInviteToken = () => { try { window.history.replaceState({}, '', window.location.pathname) } catch { /* ignore */ } }

export default function RegisterScreen({ token, onDone }) {
  const { settings } = useData()
  const { email: signedInAs, signOut, registerWithInvite } = useAuth()
  const [info, setInfo] = useState(null)             // { ok, full_name, email, role } | { ok:false, reason }
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentMail, setSentMail] = useState(false)

  useEffect(() => {
    supabase.rpc('invite_info', { p_token: token }).then(({ data, error: err }) => setInfo(err ? { ok: false, reason: 'invalid' } : data))
  }, [token])

  const submit = async (e) => {
    e.preventDefault()
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== again) return setError('The two passwords are not the same.')
    setBusy(true); setError('')
    const { error: err, signedIn } = await registerWithInvite(token, info.email, password)
    setBusy(false)
    if (err) return setError(err.message)
    if (signedIn) { clearInviteToken(); onDone() } else setSentMail(true)
  }

  const leave = () => { clearInviteToken(); onDone() }
  return (
    <div className="center-screen"><ThemeToggle className="corner" /><div className="center-card left login-card">
      <div className="sidebar-logo">
        <div className="logo-mark">{settings.logo_text}</div>
        <div><div className="logo-name">{settings.app_name}</div><div className="logo-org">{settings.org_name}</div></div>
      </div>
      {!info && <p className="muted-note">Checking your invitation…</p>}
      {info && !info.ok && (<>
        <h2>{info.reason === 'expired' ? 'This link has expired' : 'This link doesn’t work'}</h2>
        <p className="muted-note">{info.reason === 'expired' ? 'Invitation links are valid for 14 days.' : 'It may have been used already, or replaced by a newer link.'} Ask your developer to send you a new one. If you already registered, sign in instead.</p>
        <button className="btn btn-primary" onClick={leave}>Go to sign in</button>
      </>)}
      {info?.ok && signedInAs && (<>
        <h2>You’re signed in already</h2>
        <p className="muted-note">This invitation is for <strong>{info.email}</strong>, but <strong>{signedInAs}</strong> is signed in on this browser. Sign out first.</p>
        <button className="btn btn-primary" onClick={signOut}><LogOut size={14} /> Sign out</button>
      </>)}
      {info?.ok && !signedInAs && !sentMail && (
        <form onSubmit={submit}>
          <h2>Welcome, {info.full_name.split(' ')[0]}</h2>
          <p className="muted-note">Choose a password to finish creating your account{info.role ? <> as <strong>{info.role}</strong></> : null}.</p>
          <div className="field"><label>Email</label><input className="form-input" value={info.email} readOnly aria-label="Email" /></div>
          <div className="field"><label>Password</label>
            <input className="form-input" type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" aria-label="Password" /></div>
          <div className="field"><label>Repeat password</label>
            <input className="form-input" type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" aria-label="Repeat password" /></div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions"><button className="btn btn-primary" disabled={busy || !password}>{busy ? 'Creating…' : 'Create my account'}</button></div>
        </form>)}
      {sentMail && (<>
        <h2>Check your email</h2>
        <p className="muted-note">We sent a confirmation link to <strong>{info.email}</strong>. Open it, then sign in with the password you just chose.</p>
        <button className="btn btn-primary" onClick={leave}>Go to sign in</button>
      </>)}
    </div></div>
  )
}
