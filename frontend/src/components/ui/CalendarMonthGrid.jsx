import { MONTH_NAMES, MONTH_SHORT_NAMES } from '../../utils/calendarDate'
import { CALENDAR_FOCUS, CALENDAR_HOVER, CALENDAR_SELECTED } from './calendarStyles'

/** Monatsauswahl nach Klick auf "Dezember 2026 ▾": 12 Monate des angezeigten Jahres. */
export default function CalendarMonthGrid({ calendar }) {
  const { visibleMonth, gridRef, selectMonth } = calendar

  return (
    <div ref={gridRef} className="mt-2 grid grid-cols-3 gap-2 pb-1 lg:mt-3 lg:pb-2">
      {MONTH_SHORT_NAMES.map((shortName, month) => {
        const current = month === visibleMonth.month
        return (
          <button
            key={shortName}
            type="button"
            // Alle Monate per Tab erreichbar; der aktuelle erhält beim Öffnen den Fokus (tabindex="0").
            tabIndex={current ? 0 : undefined}
            aria-label={`${MONTH_NAMES[month]} ${visibleMonth.year}`}
            aria-pressed={current}
            onClick={() => selectMonth(month)}
            className={`h-10 rounded-lg text-[0.9375rem] lg:h-12 lg:text-[1.0625rem] ${CALENDAR_FOCUS} ${current ? CALENDAR_SELECTED : `text-ink ${CALENDAR_HOVER}`}`}
          >
            {shortName}
          </button>
        )
      })}
    </div>
  )
}
