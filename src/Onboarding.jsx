import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function Onboarding({ user, onDone }) {
  const [step, setStep] = useState('ask')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const roll = user.email.split('@')[0].toLowerCase()

  const save = async (fields) => {
    setBusy(true)
    setError('')
    const { error } = await supabase
      .from('profiles')
      .update(fields)
      .eq('id', user.id)
    setBusy(false)
    if (error) setError(error.message)
    else onDone()
  }

  if (step === 'name') {
    return (
      <div className="center-screen">
        <div className="card">
          <h2>Your name</h2>
          <p>This is how other people will see you.</p>
          <input
            className="text-input"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            className="btn primary"
            disabled={busy || !name.trim()}
            onClick={() => save({ is_student: false, full_name: name.trim() })}
          >
            Continue
          </button>
          <button className="btn" disabled={busy} onClick={() => setStep('ask')}>
            Back
          </button>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="center-screen">
      <div className="card">
        <h2>Are you a student?</h2>
        <p>If yes, your roll number will be <b>{roll}</b>.</p>
        <button
          className="btn primary"
          disabled={busy}
          onClick={() => save({ is_student: true })}
        >
          Yes, I'm a student
        </button>
        <button className="btn" disabled={busy} onClick={() => setStep('name')}>
          No
        </button>
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  )
}