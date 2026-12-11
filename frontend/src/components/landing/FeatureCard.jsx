const TONE_CLASSES = {
  purple: 'bg-tone-purple-bg text-accent',
  teal: 'bg-tone-teal-bg text-tone-teal',
}

export default function FeatureCard({ icon: Icon, tone, title, text }) {
  return (
    <li className="flex gap-4 rounded-panel border border-white/90 bg-white/70 p-5 shadow-panel backdrop-blur-sm">
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${TONE_CLASSES[tone]}`}>
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
      </span>
      <div>
        <h3 className="text-lg font-bold text-ink xl:text-xl">{title}</h3>
        <p className="mt-1 leading-snug text-ink-muted">{text}</p>
      </div>
    </li>
  )
}
