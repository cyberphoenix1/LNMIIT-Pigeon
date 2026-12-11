import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

export default function NewChat({ onBack, onOpen }) {
  const [q, setQ] = useState('')
  const [result, setResult] = useState({ term: '', list: [] })
  const [error, setError] = useState('')

  useEffect(() => {
    const term = q.trim()
    if (!term) return
    let cancelled = false
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc('search_people', { q: term })
      if (cancelled) return
      if (error) {
        setError(error.message)
        return
      }
      setError('')
      setResult({ term, list: data ?? [] })
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [q])

  const term = q.trim()
  const done = term && result.term === term

  return (
    <div className="app">
      <header className="search-header">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <input
          autoFocus
          placeholder="Name or full roll no."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </header>

      <main className="content">
        {error && <p className="error">{error}</p>}
        {!term && (
          <p className="empty">
            Search staff by name, or type a student's full roll number.
          </p>
        )}
        {done && result.list.length === 0 && (
          <p className="empty">
            No one found. Students you haven't chatted with only appear when
            you type their full roll number.
          </p>
        )}
        {done &&
          result.list.map((p) => (
            <button key={p.id} className="chat-row" onClick={() => onOpen(p)}>
              <Avatar name={p.full_name} url={p.avatar_url} />
              <div className="chat-main">
                <div className="chat-name">{p.full_name}</div>
                <div className="chat-sub">{p.roll_no ?? 'Staff'}</div>
              </div>
            </button>
          ))}
      </main>
    </div>
  )
}