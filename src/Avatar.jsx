export default function Avatar({ name, url, big }) {
  const initials = (name || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
  return (
    <div className={'avatar' + (big ? ' big' : '')}>
      {url ? <img src={url} alt="" /> : initials.toUpperCase()}
    </div>
  )
}