import { buildMonthGrid, DAYS_PER_WEEK, formatLongDate, WEEKDAY_INITIALS } from '../../utils/calendarDate'
import { CALENDAR_FOCUS, CALENDAR_HOVER, CALENDAR_SELECTED } from './calendarStyles'

// Kompakter Kalender (bis 1023 px, Prototyp): 7 feste 34-px-Spalten, Restbreite gleichmäßig dazwischen.
// Explizite Rollen, damit das ARIA-Grid trotz display: grid erhalten bleibt.
const MOBILE_ROW = 'max-lg:grid max-lg:grid-cols-[repeat(7,34px)] max-lg:justify-between'

const WEEKDAY_NAMES = Object.freeze(['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'])

const toWeeks = (days) =>
  Array.from({ length: days.length / DAYS_PER_WEEK }, (_, week) => days.slice(week * DAYS_PER_WEEK, (week + 1) * DAYS_PER_WEEK))

// Heute (nicht gewählt): fette Zahl in StudyFlow-Lila ohne Hintergrund.
const TODAY_CLASSES = 'font-bold text-accent'
// Kompakter Kalender: Tippfläche über ::after auf die ganze 34-px-Zelle vergrößert (sichtbar bleiben 30 px).
const COMPACT_TOUCH_TARGET = 'max-lg:relative max-lg:after:absolute max-lg:after:-inset-0.5'

function dayClasses({ inMonth, highlighted, isToday }) {
  // Ist heute zugleich gewählt, gilt nur der Stil "ausgewählt".
  if (highlighted) return CALENDAR_SELECTED
  const textClasses = isToday ? TODAY_CLASSES : inMonth ? 'text-ink' : 'text-ink-muted'
  return `${textClasses} ${CALENDAR_HOVER}`
}

/**
 * Tagesraster (6 Wochen, ab Montag) als ARIA-Grid mit "roving tabindex":
 * Nur das aktive Datum ist per Tab erreichbar, Pfeiltasten wandern (siehe useCalendarGrid).
 */
export default function CalendarDayGrid({ calendar, headingId, selectedDate, onSelect }) {
  const { visibleMonth, activeDate, highlightedDate, today, gridRef, handleGridKeyDown } = calendar
  const weeks = toWeeks(buildMonthGrid(visibleMonth))

  return (
    <table ref={gridRef} role="grid" aria-labelledby={headingId} onKeyDown={handleGridKeyDown} className="mt-1 w-full table-fixed border-collapse max-lg:block lg:mt-2">
      <thead className="max-lg:block">
        <tr role="row" className={MOBILE_ROW}>
          {WEEKDAY_INITIALS.map((initial, index) => (
            <th key={WEEKDAY_NAMES[index]} scope="col" role="columnheader" abbr={WEEKDAY_NAMES[index]} className="flex h-[34px] items-center justify-center text-[15px] font-normal text-ink lg:table-cell lg:h-10 lg:text-base lg:font-medium">
              <span aria-hidden="true">{initial}</span>
              <span className="sr-only">{WEEKDAY_NAMES[index]}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-lg:block">
        {weeks.map((week) => (
          <tr key={week[0].iso} role="row" className={MOBILE_ROW}>
            {week.map(({ iso, day, inMonth }) => (
              <td key={iso} role="gridcell" aria-selected={iso === selectedDate} className="flex h-[34px] items-center justify-center p-0 lg:table-cell lg:h-auto">
                <button
                  type="button"
                  tabIndex={iso === activeDate ? 0 : -1}
                  aria-label={formatLongDate(iso)}
                  aria-current={iso === today ? 'date' : undefined}
                  onClick={() => onSelect(iso)}
                  className={`${COMPACT_TOUCH_TARGET} mx-auto flex h-[30px] w-[30px] items-center justify-center rounded-lg text-[15px] lg:h-[2.625rem] lg:w-full ${CALENDAR_FOCUS} lg:max-w-[2.625rem] lg:text-[1.0625rem] ${dayClasses({ inMonth, highlighted: iso === highlightedDate, isToday: iso === today })}`}
                >
                  {day}
                </button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
