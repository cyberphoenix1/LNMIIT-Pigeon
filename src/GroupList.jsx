import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

const CATEGORY = {
  class: 'Class', club: 'Club', sports: 'Sports', project: 'Project',
  hostel: 'Hostel', event: 'Event', other: 'Other',
}

export default function GroupList({
  parent = null,
  pinned = false,
  version,
  onChanged,
  onOpenChat,
  onOpenChildren,
  emptyText,
}) {
  const [groups, setGroups] = useState(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    supabase
      .rpc('list_groups', { p_parent: parent, p_pinned: pinned })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          setError(error.message)
          setGroups([])
        } else {
          setError('')
          setGroups(data ?? [])
        }
      })
    return () => {
      cancelled = true
    }
  }, [parent, pinned, version])

  const togglePin = async (g) => {
    const { error } = await supabase.rpc('set_pin', { g: g.id, pin: !g.pinned })
    if (error) setError(error.message)
    else onChanged?.()
  }

  if (groups === undefined) return <p className="empty">Loading...</p>

  return (
    <>
      {error && <p className="error">{error}</p>}
      {groups.length === 0 && emptyText && <p className="empty">{emptyText}</p>}
      {groups.map((g) => {
        const body = (
          <>
            <Avatar name={g.name} url={g.avatar_url} />
            <div className="chat-main">
              <div className="chat-name">{g.name}</div>
              <div className="chat-sub">
                {CATEGORY[g.category]}
                {!g.is_member && ' · not a member'}
              </div>
            </div>
          </>
        )
        return (
          <div key={g.id} className="group-card">
            <div className="group-top">
              {g.has_children || !g.is_member ? (
                <div className="group-main">{body}</div>
              ) : (
                <button className="group-main" onClick={() => onOpenChat(g)}>
                  {body}
                </button>
              )}
              {g.is_member && (
                <button
                  className="pin"
                  aria-label="Pin"
                  onClick={() => togglePin(g)}
                >
                  {g.pinned ? '★' : '☆'}
                </button>
              )}
            </div>
            {g.has_children && (
              <div className="group-options">
                <button disabled={!g.is_member} onClick={() => onOpenChat(g)}>
                  Open chat
                </button>
                <button
                  disabled={!g.is_member}
                  onClick={() => onOpenChildren(g)}
                >
                  Child groups
                </button>
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}