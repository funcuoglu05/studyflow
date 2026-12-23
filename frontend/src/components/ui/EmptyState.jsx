const FRAME_CLASSES = Object.freeze({
  panel: 'mt-10 max-w-lg rounded-panel border border-border-soft/80 bg-white/80 px-8 py-12 shadow-panel',
  // Innerhalb einer Karte: ohne eigenen Rahmen
  embedded: 'max-w-lg px-4 py-8',
})

/** Hinweisfläche mit Icon im Kreis, Überschrift, Text und optionaler Aktion; `embedded` innerhalb einer Karte. */
export default function EmptyState({ icon: Icon, title, text, action, headingLevel = 'h2', embedded = false }) {
  const Heading = headingLevel

  return (
    <section className={`mx-auto flex flex-col items-center text-center ${FRAME_CLASSES[embedded ? 'embedded' : 'panel']}`}>
      <span className="flex size-20 items-center justify-center rounded-full bg-tone-purple-bg text-accent">
        <Icon aria-hidden="true" className="size-9" strokeWidth={1.75} />
      </span>
      <Heading className="mt-5 text-2xl font-bold text-ink">{title}</Heading>
      <p className="mt-2 text-ink-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </section>
  )
}
