import { useEffect, useRef, useState } from 'react'
import { addDays, addMonths, DAYS_PER_WEEK, monthOf, todayAsCalendarDate, weekdayIndex } from '../utils/calendarDate'

export const CALENDAR_VIEWS = Object.freeze({ days: 'days', months: 'months' })
const MONTHS_PER_YEAR = 12
const LAST_WEEKDAY_INDEX = DAYS_PER_WEEK - 1
const DAY_KEY_OFFSETS = Object.freeze({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -DAYS_PER_WEEK, ArrowDown: DAYS_PER_WEEK })

/** Nächstes aktives Datum für eine Taste im Tagesraster; null für andere Tasten. */
function dateForKey(key, activeDate, shiftKey) {
  if (key in DAY_KEY_OFFSETS) return addDays(activeDate, DAY_KEY_OFFSETS[key])
  const monthStep = shiftKey ? MONTHS_PER_YEAR : 1
  if (key === 'PageUp') return addMonths(activeDate, -monthStep)
  if (key === 'PageDown') return addMonths(activeDate, monthStep)
  if (key === 'Home') return addDays(activeDate, -weekdayIndex(activeDate))
  if (key === 'End') return addDays(activeDate, LAST_WEEKDAY_INDEX - weekdayIndex(activeDate))
  return null
}

/**
 * Zustand des Kalenders: aktives (fokussierbares) Datum, angezeigter Monat und Ansicht (Tage/Monate).
 * Ohne Auswahl ist wie im Entwurf der heutige Tag markiert.
 */
export function useCalendarGrid({ selectedDate, autoFocus }) {
  const today = todayAsCalendarDate()
  const highlightedDate = selectedDate ?? today
  const [activeDate, setActiveDate] = useState(highlightedDate)
  const [view, setView] = useState(CALENDAR_VIEWS.days)
  const gridRef = useRef(null)
  const focusPending = useRef(autoFocus)
  const visibleMonth = monthOf(activeDate)

  useEffect(() => {
    if (!focusPending.current) return
    focusPending.current = false
    gridRef.current?.querySelector('[tabindex="0"]')?.focus()
  }, [activeDate, view])

  function moveTo(date, { focus = false } = {}) {
    focusPending.current = focus
    setActiveDate(date)
  }

  // ↑/↓ blättern in der Tagesansicht um einen Monat, in der Monatsansicht um ein Jahr.
  function showAdjacent(direction) {
    const months = view === CALENDAR_VIEWS.days ? direction : direction * MONTHS_PER_YEAR
    moveTo(addMonths(activeDate, months))
  }

  const toggleView = () => setView((current) => (current === CALENDAR_VIEWS.days ? CALENDAR_VIEWS.months : CALENDAR_VIEWS.days))

  function selectMonth(month) {
    focusPending.current = true
    setActiveDate(addMonths(activeDate, month - visibleMonth.month))
    setView(CALENDAR_VIEWS.days)
  }

  function handleGridKeyDown(event) {
    const next = dateForKey(event.key, activeDate, event.shiftKey)
    if (!next) return
    event.preventDefault()
    moveTo(next, { focus: true })
  }

  return {
    today,
    highlightedDate,
    activeDate,
    visibleMonth,
    view,
    gridRef,
    showPrevious: () => showAdjacent(-1),
    showNext: () => showAdjacent(1),
    toggleView,
    selectMonth,
    handleGridKeyDown,
  }
}
