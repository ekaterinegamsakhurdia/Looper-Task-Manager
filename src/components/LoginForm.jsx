import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

/** Email + password sign-in, with "Forgot password?" (sends Supabase's reset email). */
export default function LoginForm({ onDone, onCancel }) {
  const { signIn, resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('signin')       // 'signin' | 'reset'
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(''); setInfo('')
    if (mode === 'reset') {
      const { error: err } = await resetPassword(email)
      setBusy(false)
      if (err) setError(err.message); else setInfo('If that email has a login, a reset link is on its way. Open it on this device.')
      return
    }
    const { error: err } = await signIn(email, password)
    setBusy(false)
    if (err) setError(err.message); else onDone?.()
  }
  return (
    <form onSubmit={submit}>
      <div className="field"><label>Email</label>
        <input className="form-input" type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
      {mode === 'signin' && (
        <div className="field"><label>Password</label>
          <div className="pw-wrap">
            <input className="form-input" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} tabIndex={0}>
              {show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div></div>)}
      {error && <div className="form-error">{error}</div>}
      {info && <div className="form-info">{info}</div>}
      <div className="modal-actions">
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
        <button className="btn btn-primary" disabled={busy || !email || (mode === 'signin' && !password)}>
          {mode === 'reset' ? (busy ? 'Sending…' : 'Send reset link') : (busy ? 'Signing in…' : 'Sign in')}</button>
      </div>
      <button type="button" className="link-btn center" onClick={() => { setMode(mode === 'signin' ? 'reset' : 'signin'); setError(''); setInfo('') }}>
        {mode === 'signin' ? 'Forgot password?' : 'Back to sign in'}</button>
    </form>
  )
}
