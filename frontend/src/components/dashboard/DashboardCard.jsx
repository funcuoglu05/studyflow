import { useId } from 'react'

const DEFAULT_PADDING = 'p-3 md:px-5 md:py-4'

/**
 * Helle Karte des Dashboards mit Icon und Überschrift (h2); `aside` steht rechts neben der Überschrift.
 * `paddingClassName` ersetzt den Innenabstand (niedrigere Karten wie Fortschritt und Woche).
 * Mit `headingRef` kann die Überschrift per Skript fokussiert werden (z. B. nach dem Löschen einer Zeile).
 */
export default function DashboardCard({ title, icon: Icon, subtitle, aside, headingRef, className = '', paddingClassName = DEFAULT_PADDING, children }) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-panel border border-border-soft/80 bg-white/80 shadow-panel ${paddingClassName} ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={headingRef ? -1 : undefined}
          className="flex items-center gap-2 text-lg font-bold text-ink focus:outline-none md:text-2xl"
        >
          {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 self-center text-accent md:size-6" strokeWidth={2} />}
          {title}
          {subtitle && <span className="hidden text-sm font-normal text-ink-muted md:inline">{subtitle}</span>}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
