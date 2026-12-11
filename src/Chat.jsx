import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

const FEEDBACK = {
  waiting_for_approval: 'You can send more messages once they accept.',
  accept_first: 'Accept their request in the Requests tab to reply.',
  blocked: 'This person is not accepting messages',
  invalid: 'Message could not be sent.',
}

const fmt = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function Chat({ me, person, tick, onBack }) {
  const [messages, setMessages] = useState([])
  const [rel, setRel] = useState(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const bottomRef = useRef(null)

  const load = useCallback(async () => {
    const pair =
      `and(sender_id.eq.${me},recipient_id.eq.${person.id}),` +
      `and(sender_id.eq.${person.id},recipient_id.eq.${me})`
    const [m, r] = await Promise.all([
      supabase
        .from('messages')
        .select('id, sender_id, body, created_at, read_at')
        .or(pair)
        .order('created_at', { ascending: true }),
      supabase
        .from('contact_requests')
        .select('sender_id, recipient_id, status')
        .or(pair)
        .maybeSingle(),
    ])
    setMessages(m.data ?? [])
    setRel(r.data ?? null)
  }, [me, person.id])

  useEffect(() => {
    load()
  }, [load, tick])

  useEffect(() => {
    const unread = messages.some((m) => m.sender_id === person.id && !m.read_at)
    if (unread) supabase.rpc('mark_chat_read', { other_user: person.id })
  }, [messages, person.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages])

  const send = async () => {
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    const { data: result, error } = await supabase.rpc('send_direct_message', {
      to_user: person.id,
      msg: body,
    })
    setSending(false)
    if (error) {
      setFeedback(error.message)
      return
    }
    if (result === 'sent' || result === 'sent_pending') {
      setText('')
      setFeedback('')
    } else {
      setFeedback(FEEDBACK[result] ?? 'Message could not be sent.')
    }
    await load()
  }

  const blocked = rel?.status === 'blocked'
  let note = ''
  if (blocked) note = FEEDBACK.blocked
  else if (feedback) note = feedback
  else if (rel?.status === 'pending' && rel.sender_id === me)
    note = 'Waiting for approval'
  else if (rel?.status === 'pending')
    note = `${person.full_name} sent you a request. Accept it in the Requests tab to reply.`

  return (
    <div className="app">
      <header className="chat-header">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <Avatar name={person.full_name} url={person.avatar_url} />
        <div>
          <div className="chat-name">{person.full_name}</div>
          <div className="chat-sub">{person.roll_no ?? 'Staff'}</div>
        </div>
      </header>

      <main className="messages">
        {messages.map((m) => (
          <div
            key={m.id}
            className={'bubble ' + (m.sender_id === me ? 'me' : 'them')}
          >
            <span>{m.body}</span>
            <time>{fmt(m.created_at)}</time>
          </div>
        ))}
        <div ref={bottomRef} />
      </main>

      {note && <p className="note">{note}</p>}

      <div className={'composer' + (blocked ? ' disabled' : '')}>
        <input
          placeholder="Message"
          value={text}
          disabled={blocked}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button onClick={send} disabled={blocked || sending || !text.trim()}>
          Send
        </button>
      </div>
    </div>
  )
}