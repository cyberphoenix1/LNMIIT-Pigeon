import { supabase } from './supabaseClient'

export default function Login() {
  const signIn = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: { prompt: 'select_account' },
      },
    })

  return (
    <div style={{ padding: 24, textAlign: 'center' }}>
      <h1>LNMIIT Messenger</h1>
      <p>Sign in with your college Google account</p>
      <button onClick={signIn} style={{ padding: '12px 20px', fontSize: 16 }}>
        Continue with Google
      </button>
    </div>
  )
}