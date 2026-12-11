import { useState } from 'react'
import GroupList from './GroupList'

export default function ChildGroups({ group, onBack, onOpenChat, onOpenChildren }) {
  const [version, setVersion] = useState(0)
  return (
    <div className="app">
      <header className="search-header">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="screen-title">{group.name} · child groups</h2>
      </header>
      <main className="content">
        <GroupList
          parent={group.id}
          version={version}
          onChanged={() => setVersion((v) => v + 1)}
          onOpenChat={onOpenChat}
          onOpenChildren={onOpenChildren}
          emptyText="No child groups yet."
        />
      </main>
    </div>
  )
}