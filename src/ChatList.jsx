import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

function formatTime(iso) {
  const d = new Date(iso)
  const now = new Date()
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  if (now - d < 6 * 24 * 60 * 60 * 1000)
    return d.toLocaleDateString([], { weekday: 'short' })
  return d.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: '2-digit' })
}

export default function ChatList({ query, tick, onOpen }) {
  const [chats, setChats] = useState(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    supabase.rpc('my_chats').then(({ data, error }) => {
      if (cancelled) return
      if (error) {
        setError(error.message)
        setChats([])
      } else {
        setError('')
        setChats(data ?? [])
      }
    })
    return () => {
      cancelled = true
    }
  }, [tick])

  if (chats === undefined) return <p className="empty">Loading...</p>

  const term = query.trim().toLowerCase()
  const shown = chats.filter(
    (c) =>
      !term ||
      (c.full_name ?? '').toLowerCase().includes(term) ||
      (c.roll_no ?? '').includes(term)
  )

  return (
    <>
      {error && <p className="error">{error}</p>}
      {chats.length === 0 && (
        <p className="empty">No chats yet. Tap the button below to start one.</p>
      )}
      {chats.length > 0 && shown.length === 0 && (
        <p className="empty">No chats found</p>
      )}
      {shown.map((c) => (
        <button
          key={c.id}
          className={'chat-row' + (c.unread ? ' unread' : '')}
          onClick={() => onOpen(c)}
        >
          <Avatar name={c.full_name} url={c.avatar_url} />
          <span className="chat-name">{c.full_name}</span>
          <span className="chat-time">{formatTime(c.last_at)}</span>
        </button>
      ))}
    </>
  )
}