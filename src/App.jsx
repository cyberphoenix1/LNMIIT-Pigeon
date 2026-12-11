import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Login from './Login'
import Onboarding from './Onboarding'
import Home from './Home'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [profileState, setProfileState] = useState({
    userId: null,
    data: undefined,
    error: null,
  })
  const [profileVersion, setProfileVersion] = useState(0)
  const userId = session?.user?.id

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) console.error('Session load failed:', error)
        setSession(data?.session ?? null)
      })
      .catch((err) => {
        console.error('Session load failed:', err)
        setSession(null)
      })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function loadProfile() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (cancelled) return
        if (error || !data) {
          console.error('Profile load failed:', error)
          setProfileState({
            userId,
            data: null,
            error: error?.message || 'Profile not found',
          })
          return
        }
        setProfileState({ userId, data, error: null })
      } catch (err) {
        if (cancelled) return
        console.error('Profile load failed:', err)
        setProfileState({
          userId,
          data: null,
          error: err instanceof Error ? err.message : 'Failed to load profile',
        })
      }
    }

    loadProfile()
    return () => {
      cancelled = true
    }
  }, [userId, profileVersion])

  const isCurrentUserProfile = profileState.userId === userId
  const myProfile = isCurrentUserProfile ? profileState.data : undefined
  const profileError = isCurrentUserProfile ? profileState.error : null

  if (session === undefined) return <p className="empty">Loading...</p>
  if (!session) return <Login />
  if (profileError) {
    return (
      <div className="center-screen">
        <div className="card">
          <h2>Could not load profile</h2>
          <p className="error">{profileError}</p>
          <button
            className="btn primary"
            onClick={() => {
              setProfileState({ userId: null, data: undefined, error: null })
              setProfileVersion((v) => v + 1)
            }}
          >
            Retry
          </button>
          <button className="btn" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    )
  }
  if (!myProfile) return <p className="empty">Loading...</p>
  if (myProfile.is_student === null) {
    return (
      <Onboarding
        user={session.user}
        onDone={() => setProfileVersion((v) => v + 1)}
      />
    )
  }
  return (
    <Home
      profile={myProfile}
      onProfileChanged={() => setProfileVersion((v) => v + 1)}
    />
  )
}