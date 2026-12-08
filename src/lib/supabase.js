import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// When .env is missing the app shows a setup screen instead of a blank page.
export const supabaseConfigured = Boolean(url && key)
export const supabase = supabaseConfigured ? createClient(url, key) : null

/** A throw-away client that never touches the saved session. Used to create a teammate's
 *  login (auth.signUp would otherwise sign the developer out and sign the new person in). */
export const createIsolatedClient = () => (supabaseConfigured
  ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'looper-isolated' } })
  : null)
