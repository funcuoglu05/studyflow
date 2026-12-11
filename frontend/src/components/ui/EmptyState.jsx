/** Hinweisfläche mit Icon im Kreis, Überschrift, Text und optionaler Aktion. */
export default function EmptyState({ icon: Icon, title, text, action, headingLevel = 'h2' }) {
  const Heading = headingLevel

  return (
    <section className="mx-auto mt-10 flex max-w-lg flex-col items-center rounded-panel border border-border-soft/80 bg-white/80 px-8 py-12 text-center shadow-panel">
      <span className="flex size-20 items-center justify-center rounded-full bg-tone-purple-bg text-accent">
        <Icon aria-hidden="true" className="size-9" strokeWidth={1.75} />
      </span>
      <Heading className="mt-5 text-2xl font-bold text-ink">{title}</Heading>
      <p className="mt-2 text-ink-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </section>
  )
}
