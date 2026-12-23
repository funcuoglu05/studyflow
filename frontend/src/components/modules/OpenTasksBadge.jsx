const TONE_CLASSES = {
  open: 'bg-badge-open-bg text-badge-open',
  idle: 'bg-badge-idle-bg text-badge-idle',
}

const SIZE_CLASSES = {
  regular: 'px-5 py-1 text-[12.5px] md:px-6 md:py-1.5 md:text-lg',
  // Kleine Variante für Listen (Dashboard "Module auf einen Blick")
  small: 'px-2.5 py-1 text-[10.5px]/[1.3333] md:px-3 md:text-[13px]/[1.3333]',
}

export default function OpenTasksBadge({ count, size = 'regular' }) {
  const tone = count > 0 ? 'open' : 'idle'
  return (
    <span className={`whitespace-nowrap rounded-full font-bold ${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]}`}>{count} offen</span>
  )
}
