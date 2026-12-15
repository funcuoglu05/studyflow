import { ArrowDown, ArrowUp } from 'lucide-react'
import { CALENDAR_FOCUS, CALENDAR_HOVER } from './calendarStyles'

const ARROW_BUTTON = `flex size-9 items-center justify-center rounded-lg lg:size-11 text-ink ${CALENDAR_HOVER} ${CALENDAR_FOCUS}`

const NAVIGATION_LABELS = Object.freeze({
  days: { previous: 'Vorheriger Monat', next: 'Nächster Monat' },
  months: { previous: 'Vorheriges Jahr', next: 'Nächstes Jahr' },
})

/** Kopfzeile: links "Dezember 2026 ▾" (Monats-/Jahresauswahl), rechts ↑ vorheriger und ↓ nächster Monat. */
export default function CalendarHeader({ headingId, label, view, onToggleView, onPrevious, onNext }) {
  const { previous, next } = NAVIGATION_LABELS[view]
  const monthsOpen = view === 'months'

  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onToggleView}
        aria-expanded={monthsOpen}
        className={`-ml-1 flex items-center gap-1.5 rounded-lg px-1 py-1 text-base font-bold lg:py-1.5 lg:text-[1.0625rem] text-ink lg:gap-2.5 ${CALENDAR_HOVER} ${CALENDAR_FOCUS}`}
      >
        <span id={headingId} aria-live="polite">
          {label}
        </span>
        <span className="sr-only">, Monat und Jahr wählen</span>
        <svg aria-hidden="true" viewBox="0 0 10 6" className={`h-1 w-2 fill-current lg:h-1.5 lg:w-2.5 transition ${monthsOpen ? 'rotate-180' : ''}`}>
          <path d="M0 0h10L5 6z" />
        </svg>
      </button>
      <div className="flex gap-0.5 lg:gap-1">
        <button type="button" onClick={onPrevious} aria-label={previous} title={previous} className={ARROW_BUTTON}>
          <ArrowUp aria-hidden="true" className="size-5 lg:size-6" strokeWidth={1.5} />
        </button>
        <button type="button" onClick={onNext} aria-label={next} title={next} className={ARROW_BUTTON}>
          <ArrowDown aria-hidden="true" className="size-5 lg:size-6" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}
