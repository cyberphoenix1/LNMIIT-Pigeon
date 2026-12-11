import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

const fmt = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function GroupChat({ me, group, onBack, onNewChild }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('get_group_messages', { g: group.id })
    if (error) setError(error.message)
    else setMessages(data ?? [])
  }, [group.id])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const channel = supabase
      .channel(`group-${group.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${group.id}`,
        },
        load
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [group.id, load])

  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages])

  const send = async () => {
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    const { data, error } = await supabase.rpc('send_group_message', {
      g: group.id,
      msg: body,
    })
    setSending(false)
    if (error) {
      setError(error.message)
      return
    }
    if (data === 'sent') {
      setText('')
      setError('')
    } else {
      setError('Message could not be sent.')
    }
    await load()
  }

  return (
    <div className="app">
      <header className="chat-header">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <Avatar name={group.name} url={group.avatar_url} />
        <div>
          <div className="chat-name">{group.name}</div>
          <div className="chat-sub">{group.category}</div>
        </div>
        {group.is_admin && (
          <button className="header-action" onClick={onNewChild}>
            + Child group
          </button>
        )}
      </header>

      <main className="messages">
        {messages.map((m) => {
          const mine = m.sender_id === me
          return (
            <div key={m.id} className={'bubble ' + (mine ? 'me' : 'them')}>
              <div>
                {!mine && <div className="sender">{m.sender_name}</div>}
                <span>{m.body}</span>
              </div>
              <time>{fmt(m.created_at)}</time>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </main>

      {error && <p className="note">{error}</p>}

      <div className="composer">
        <input
          placeholder="Message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button onClick={send} disabled={sending || !text.trim()}>
          Send
        </button>
      </div>
    </div>
  )
}