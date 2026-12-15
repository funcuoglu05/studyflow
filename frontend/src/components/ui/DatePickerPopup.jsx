import { useId } from 'react'
import { CALENDAR_VIEWS, useCalendarGrid } from '../../hooks/useCalendarGrid'
import { formatMonthYear, todayAsCalendarDate } from '../../utils/calendarDate'
import CalendarDayGrid from './CalendarDayGrid'
import CalendarHeader from './CalendarHeader'
import CalendarMonthGrid from './CalendarMonthGrid'
import { CALENDAR_FOCUS } from './calendarStyles'

const FOOTER_BUTTON = `rounded-lg px-1 py-1 text-[15px] text-accent lg:py-1.5 lg:text-[1.0625rem] hover:underline ${CALENDAR_FOCUS}`

/**
 * Kalenderfenster unter dem Datumsfeld; Position setzt useDatePicker über popupRef.
 * Schwebt mit eigener Ebene (z-[60]) über dem Dialog und darf über dessen Rand hinausragen.
 */
export default function DatePickerPopup({ id, popupRef, selectedDate, autoFocus, onSelect, onClear, onClose }) {
  const calendar = useCalendarGrid({ selectedDate, autoFocus })
  const headingId = useId()
  const showsDays = calendar.view === CALENDAR_VIEWS.days
  const { year } = calendar.visibleMonth

  function handleKeyDown(event) {
    if (event.key !== 'Escape') return
    // Nur den Kalender schließen, nicht den umgebenden Dialog
    event.preventDefault()
    event.stopPropagation()
    onClose()
  }

  return (
    <div
      ref={popupRef}
      id={id}
      role="dialog"
      aria-label="Datum wählen"
      onKeyDown={handleKeyDown}
      className="fixed z-[60] max-h-[calc(100dvh-1rem)] touch-manipulation overflow-y-auto rounded-xl border border-border-soft bg-white p-3 font-sans text-ink shadow-card lg:px-4 lg:pb-3 lg:pt-4"
    >
      <CalendarHeader
        headingId={headingId}
        label={showsDays ? formatMonthYear(calendar.visibleMonth) : String(year)}
        view={calendar.view}
        onToggleView={calendar.toggleView}
        onPrevious={calendar.showPrevious}
        onNext={calendar.showNext}
      />
      {showsDays ? (
        <CalendarDayGrid calendar={calendar} headingId={headingId} selectedDate={selectedDate} onSelect={onSelect} />
      ) : (
        <CalendarMonthGrid calendar={calendar} />
      )}
      <div className="mt-1 flex items-center justify-between lg:mt-3">
        <button type="button" onClick={onClear} className={FOOTER_BUTTON}>
          Löschen
        </button>
        <button type="button" onClick={() => onSelect(todayAsCalendarDate())} className={FOOTER_BUTTON}>
          Heute
        </button>
      </div>
    </div>
  )
}
