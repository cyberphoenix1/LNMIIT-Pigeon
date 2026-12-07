import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Login from './Login'
import Onboarding from './Onboarding'
import Home from './Home'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(undefined)
  const [profileVersion, setProfileVersion] = useState(0)
  const userId = session?.user?.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (!cancelled) setProfile(data)
      })
    return () => {
      cancelled = true
   }
  }, [userId, profileVersion])

 const myProfile = profile?.id === userId ? profile : undefined

  if (session === undefined) return <p className="empty">Loading...</p>
  if (!session) return <Login />
  if (!myProfile) return <p className="empty">Loading...</p>
  if (myProfile.is_student === null) {
    return (
      <Onboarding
        user={session.user}
        onDone={() => setProfileVersion((v) => v + 1)}
      />
    )
  }
  return <Home profile={myProfile} />
}