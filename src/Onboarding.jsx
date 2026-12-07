import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function Onboarding({ user, onDone }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const roll = user.email.split('@')[0].toLowerCase()

  const choose = async (isStudent) => {
    setBusy(true)
    const { error } = await supabase
      .from('profiles')
      .update({ is_student: isStudent })
      .eq('id', user.id)
    setBusy(false)
    if (error) setError(error.message)
    else onDone()
  }

  return (
    <div className="center-screen">
      <div className="card">
        <h2>Are you a student?</h2>
        <p>If yes, your roll number will be <b>{roll}</b>.</p>
        <button className="btn primary" disabled={busy} onClick={() => choose(true)}>
          Yes, I'm a student
        </button>
        <button className="btn" disabled={busy} onClick={() => choose(false)}>
          No
        </button>
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  )
}