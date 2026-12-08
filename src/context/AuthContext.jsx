import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

// Two modes, switched in Customize → Workspace ("Require sign-in"):
//  • open test mode: nobody has to sign in; "Viewing as" picks who you are.
//  • accounts mode: every team member signs in with email + password. Their email is
//    matched to an employee, which decides their inbox, "My tasks" and role.
// Emails listed in `app_admins` are developers and also get the Customize screen.
const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)           // first getSession() finished
  const [isDeveloper, setIsDeveloper] = useState(false)
  const [checking, setChecking] = useState(false)
  const [recovery, setRecovery] = useState(false)     // opened from a "reset password" email

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_OUT') setRecovery(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const email = session?.user?.email || null
  useEffect(() => {
    let alive = true
    if (!email) { setIsDeveloper(false); setChecking(false); return }
    setChecking(true)
    // RLS: a signed-in user only sees their own app_admins row, a developer sees all.
    supabase.from('app_admins').select('email').then(({ data }) => {
      if (!alive) return
      setIsDeveloper(Array.isArray(data) && data.length > 0)
      setChecking(false)
    })
    return () => { alive = false }
  }, [email])

  const signIn = useCallback(async (mail, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: mail.trim(), password })
    return { error }
  }, [])
  const signOut = useCallback(() => supabase.auth.signOut(), [])
  const resetPassword = useCallback(async (mail) => {
    const { error } = await supabase.auth.resetPasswordForEmail(mail.trim(), { redirectTo: window.location.origin })
    return { error }
  }, [])
  // Registration from an invitation link: the database only lets the account through when the
  // token matches this exact email, so the token is sent along as sign-up metadata.
  const registerWithInvite = useCallback(async (token, mail, password) => {
    const { data, error } = await supabase.auth.signUp({ email: mail.trim(), password, options: { data: { invite_token: token } } })
    if (error) {
      return { error: { message: /database error|invitation/i.test(error.message)
        ? 'This invitation is no longer valid. Ask for a new link.' : error.message } }
    }
    if (Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
      return { error: { message: 'This email already has a login. Go to the sign-in page and use “Forgot password?”.' } }
    }
    await supabase.rpc('complete_invite', { p_token: token })
    return { error: null, signedIn: !!data?.session }
  }, [])
  const setPassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (!error) setRecovery(false)
    return { error }
  }, [])

  const value = useMemo(() => ({ session, ready, email, isDeveloper, checking, recovery, signIn, signOut, resetPassword, setPassword, registerWithInvite }),
    [session, ready, email, isDeveloper, checking, recovery, signIn, signOut, resetPassword, setPassword, registerWithInvite])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
