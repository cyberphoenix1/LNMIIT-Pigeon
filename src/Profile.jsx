import { useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import Avatar from './Avatar'

// center-crop to a square and shrink, so every photo is small
async function toSquareJpeg(file, size = 256) {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - side) / 2
  const sy = (bitmap.height - side) / 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  canvas.getContext('2d').drawImage(bitmap, sx, sy, side, side, 0, 0, size, size)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
}

export default function Profile({ profile, onChanged }) {
  const fileRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onPick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const blob = await toSquareJpeg(file)
      if (!blob) throw new Error('Could not read that image')

      const path = `${profile.id}/${Date.now()}.jpg`
      const up = await supabase.storage
        .from('avatars')
        .upload(path, blob, { contentType: 'image/jpeg' })
      if (up.error) throw up.error

      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      const upd = await supabase
        .from('profiles')
        .update({ avatar_url: data.publicUrl })
        .eq('id', profile.id)
      if (upd.error) throw upd.error

      // clean up the previous photo
      const oldPath = profile.avatar_url?.split('/avatars/')[1]
      if (oldPath) await supabase.storage.from('avatars').remove([oldPath])

      onChanged()
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const onRemove = async () => {
    setBusy(true)
    setError('')
    try {
      const upd = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', profile.id)
      if (upd.error) throw upd.error

      const oldPath = profile.avatar_url?.split('/avatars/')[1]
      if (oldPath) await supabase.storage.from('avatars').remove([oldPath])

      onChanged()
    } catch (err) {
      setError(err.message || 'Could not remove the photo')
    } finally {
      setBusy(false)
    }
  }  

  return (
    <div className="profile">
      <Avatar name={profile.full_name} url={profile.avatar_url} big />
      <button
        className="btn"
        disabled={busy}
        onClick={() => fileRef.current?.click()}
      >
        {busy ? 'Uploading...' : 'Change photo'}
      </button>

      {profile.avatar_url && (
        <button className="btn" disabled={busy} onClick={onRemove}>
          Remove photo
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={onPick}
      />
      {error && <p className="error">{error}</p>}

      <h2 className="profile-name">{profile.full_name}</h2>
      <p className="profile-sub">
        {profile.roll_no ? `Roll no: ${profile.roll_no}` : 'Staff'}
      </p>
      <p className="profile-sub">{profile.email}</p>

      <button className="btn" onClick={() => supabase.auth.signOut()}>
        Sign out
      </button>
    </div>
  )
}