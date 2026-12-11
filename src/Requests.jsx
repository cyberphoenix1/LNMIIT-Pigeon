import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

export default function Requests({ me, query, tick }) {
  const [items, setItems] = useState(undefined)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    const { data: reqs, error: e1 } = await supabase
      .from('contact_requests')
      .select('sender_id, created_at')
      .eq('recipient_id', me)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
    if (e1) {
      setError(e1.message)
      setItems([])
      return
    }
    const ids = reqs.map((r) => r.sender_id)
    if (!ids.length) {
      setItems([])
      return
    }
    const [people, msgs] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, roll_no, avatar_url')
        .in('id', ids),
      supabase
        .from('messages')
        .select('sender_id, body, created_at')
        .eq('recipient_id', me)
        .in('sender_id', ids)
        .order('created_at', { ascending: true }),
    ])
    setError(people.error?.message || msgs.error?.message || '')
    setItems(
      reqs.map((r) => ({
        person: (people.data ?? []).find((p) => p.id === r.sender_id),
        first: (msgs.data ?? []).find((m) => m.sender_id === r.sender_id),
        senderId: r.sender_id,
      }))
    )
  }, [me])

  useEffect(() => {
    load()
  }, [load, tick])

  const respond = async (senderId, action) => {
    setBusyId(senderId)
    const { error } = await supabase.rpc('respond_to_request', {
      from_user: senderId,
      action,
    })
    setBusyId(null)
    if (error) setError(error.message)
    else await load()
  }

  if (items === undefined) return <p className="empty">Loading...</p>

  const term = query.trim().toLowerCase()
  const shown = items.filter(({ person }) => {
    if (!term) return true
    const name = (person?.full_name ?? '').toLowerCase()
    const roll = (person?.roll_no ?? '').toLowerCase()
    return name.includes(term) || roll.includes(term)
  })

  return (
    <>
      {error && <p className="error">{error}</p>}
      {shown.length === 0 && <p className="empty">No requests</p>}
      {shown.map(({ person, first, senderId }) => (
        <div key={senderId} className="req-card">
          <div className="req-top">
            <Avatar name={person?.full_name} url={person?.avatar_url} />
            <div className="chat-main">
              <div className="chat-name">{person?.full_name ?? 'Unknown'}</div>
              <div className="chat-sub">{person?.roll_no ?? 'Staff'}</div>
            </div>
          </div>
          {first && <div className="req-msg">{first.body}</div>}
          <div className="req-actions">
            <button
              className="accept"
              disabled={busyId === senderId}
              onClick={() => respond(senderId, 'accept')}
            >
              Accept
            </button>
            <button
              disabled={busyId === senderId}
              onClick={() => respond(senderId, 'block')}
            >
              Block
            </button>
          </div>
        </div>
      ))}
    </>
  )
}