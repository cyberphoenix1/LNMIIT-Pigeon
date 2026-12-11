import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import NewChat from './NewChat'
import Chat from './Chat'
import ChatList from './ChatList'
import Requests from './Requests'
import Communities from './Communities'
import CreateGroup from './CreateGroup'
import GroupChat from './GroupChat'
import ChildGroups from './ChildGroups'
import { ChatIcon, CommunitiesIcon, RequestIcon, ProfileIcon } from './icons'
import Profile from './Profile'

const TABS = [
  { label: 'Chats', icon: ChatIcon },
  { label: 'Communities', icon: CommunitiesIcon },
  { label: 'Requests', icon: RequestIcon },
  { label: 'Profile', icon: ProfileIcon },
]

export default function Home({ profile, onProfileChanged }) {
  const [tab, setTab] = useState(0)
  const [query, setQuery] = useState('')
  const [reqQuery, setReqQuery] = useState('')
  const [stack, setStack] = useState([])
  const [tick, setTick] = useState(0)

  const view = stack[stack.length - 1]
  const push = (v) => setStack((s) => [...s, v])
  const pop = () => setStack((s) => s.slice(0, -1))
  const replace = (v) => setStack((s) => [...s.slice(0, -1), v])

  useEffect(() => {
    const bump = () => setTick((t) => t + 1)
    const id = profile.id
    const channel = supabase
      .channel('pigeon-live')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `recipient_id=eq.${id}` }, bump)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `sender_id=eq.${id}` }, bump)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'contact_requests', filter: `recipient_id=eq.${id}` }, bump)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'contact_requests', filter: `sender_id=eq.${id}` }, bump)
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [profile.id])

  const openGroupChat = (group) => push({ name: 'group', group })
  const openChildren = (group) => push({ name: 'children', group })

  if (view?.name === 'search') {
    return (
      <NewChat
        onBack={pop}
        onOpen={(person) => replace({ name: 'chat', person })}
      />
    )
  }
  if (view?.name === 'chat') {
    return <Chat me={profile.id} person={view.person} tick={tick} onBack={pop} />
  }
  if (view?.name === 'group') {
    return (
      <GroupChat
        key={view.group.id}
        me={profile.id}
        group={view.group}
        onBack={pop}
        onNewChild={() => push({ name: 'newgroup', parent: view.group })}
      />
    )
  }
  if (view?.name === 'children') {
    return (
      <ChildGroups
        key={view.group.id}
        group={view.group}
        onBack={pop}
        onOpenChat={openGroupChat}
        onOpenChildren={openChildren}
      />
    )
  }
  if (view?.name === 'newgroup') {
    return <CreateGroup parent={view.parent} onBack={pop} onCreated={pop} />
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>Pigeon</h1>
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>

      {(tab === 0 || tab === 2) && (
        <div className="searchbar">
          <input
            placeholder={tab === 0 ? 'Search name or roll no.' : 'Search requests'}
            value={tab === 0 ? query : reqQuery}
            onChange={(e) =>
              tab === 0 ? setQuery(e.target.value) : setReqQuery(e.target.value)
            }
          />
        </div>
      )}

      <main className="content">
        {tab === 0 && (
          <ChatList
            query={query}
            tick={tick}
            onOpen={(person) => push({ name: 'chat', person })}
          />
        )}
        {tab === 1 && (
          <Communities onOpenChat={openGroupChat} onOpenChildren={openChildren} />
        )}
        {tab === 2 && (
          <Requests me={profile.id} query={reqQuery} tick={tick} />
        )}
        {tab === 3 && <Profile profile={profile} onChanged={onProfileChanged} />}
      </main>

      {(tab === 0 || tab === 1) && (
        <button
          className="fab"
          aria-label={tab === 0 ? 'New chat' : 'New group'}
          onClick={() =>
            push(tab === 0 ? { name: 'search' } : { name: 'newgroup', parent: null })
          }
        >
          {tab === 0 ? '💬' : '＋'}
        </button>
      )}

      <nav className="tabs">
        {TABS.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            className={i === tab ? 'active' : ''}
            onClick={() => setTab(i)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}