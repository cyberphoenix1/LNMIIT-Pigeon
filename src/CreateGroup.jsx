import { useState } from 'react'
import { supabase } from './supabaseClient'

const CATEGORIES = [
  ['class', 'Class'], ['club', 'Club'], ['sports', 'Sports'],
  ['project', 'Project'], ['hostel', 'Hostel'], ['event', 'Event'],
  ['other', 'Other'],
]

export default function CreateGroup({ parent, onBack, onCreated }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('other')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setBusy(true)
    setError('')
    const { error } = await supabase.rpc('create_group', {
      g_name: name,
      g_category: category,
      g_description: description,
      g_parent: parent?.id ?? null,
    })
    setBusy(false)
    if (error) setError(error.message)
    else onCreated()
  }

  return (
    <div className="app">
      <header className="search-header">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="screen-title">
          {parent ? `New child group of ${parent.name}` : 'New group'}
        </h2>
      </header>
      <main className="content form">
        <input
          className="text-input"
          placeholder="Group name"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          className="text-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <textarea
          className="text-input"
          placeholder="Description (optional)"
          rows={3}
          maxLength={500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        <button
          className="btn primary"
          disabled={busy || !name.trim()}
          onClick={submit}
        >
          Create group
        </button>
      </main>
    </div>
  )
}