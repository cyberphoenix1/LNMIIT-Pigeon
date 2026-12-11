import { useState } from 'react'
import GroupList from './GroupList'

export default function Communities({ onOpenChat, onOpenChildren }) {
  const [version, setVersion] = useState(0)
  const common = {
    version,
    onChanged: () => setVersion((v) => v + 1),
    onOpenChat,
    onOpenChildren,
  }
  return (
    <>
      <h3 className="section-title">Pinned</h3>
      <GroupList pinned {...common} emptyText="Tap ☆ on a group to pin it here." />
      <h3 className="section-title">All communities</h3>
      <GroupList {...common} emptyText="No communities yet. Tap + to create one." />
    </>
  )
}