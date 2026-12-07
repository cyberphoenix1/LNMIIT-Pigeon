import { useState } from 'react'
import { supabase } from './supabaseClient'

const TABS = ['Chats', 'Tab 2', 'Tab 3', 'Tab 4']

// TEMPORARY sample data: delete when real chats are connected
const SAMPLE = [
  { id: 1, name: 'Aarav Sharma', time: '10:42', unread: true },
  { id: 2, name: 'Meera Joshi', time: 'Yesterday', unread: false },
  { id: 3, name: 'Rohan Verma', time: 'Mon', unread: false },
]

function Avatar({ name, url }) {
  const initials = (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('')
  return (
    <div className="avatar">
      {url ? <img src={url} alt="" /> : initials.toUpperCase()}
    </div>
  )
}

function ChatRow({ chat }) {
  return (
    <button className={'chat-row' + (chat.unread ? ' unread' : '')}>
      <Avatar name={chat.name} url={chat.avatar_url} />
      <span className="chat-name">{chat.name}</span>
      <span className="chat-time">{chat.time}</span>
    </button>
  )
}

export default function Home() {
  const [tab, setTab] = useState(0)
  const [query, setQuery] = useState('')

  const chats = SAMPLE.filter((c) =>
    c.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <div className="app">
      <header className="topbar">
        <h1>LNMIIT Chat</h1>
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>

      <div className="searchbar">
        <input
          placeholder="Search name or roll no."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <main className="content">
        {tab === 0 ? (
          chats.length ? (
            chats.map((c) => <ChatRow key={c.id} chat={c} />)
          ) : (
            <p className="empty">No chats found</p>
          )
        ) : (
          <p className="empty">Nothing here yet</p>
        )}
      </main>

      {tab === 0 && <button className="fab" aria-label="New chat">💬</button>}

      <nav className="tabs">
        {TABS.map((t, i) => (
          <button key={t} className={i === tab ? 'active' : ''} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </nav>
    </div>
  )
}