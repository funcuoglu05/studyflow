const TONE_CLASSES = {
  open: 'bg-badge-open-bg text-badge-open',
  idle: 'bg-badge-idle-bg text-badge-idle',
}

export default function OpenTasksBadge({ count }) {
  const tone = count > 0 ? 'open' : 'idle'
  return (
    <span className={`rounded-full px-6 py-1.5 text-lg font-bold ${TONE_CLASSES[tone]}`}>{count} offen</span>
  )
}
