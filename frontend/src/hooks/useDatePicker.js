import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { formatGermanDate, isIsoDate, parseGermanDate } from '../utils/calendarDate'
import { scrollToFitBelow } from '../utils/popupPosition'
import { isCompactViewport } from '../utils/viewport'

// Abstand zwischen Feld und Kalender sowie Mindestabstand zum Bildschirmrand in px
const POPUP_GAP = 2
const VIEWPORT_EDGE = 8
const SCROLLABLE = /(auto|scroll)/
// Breite des kompakten Kalenders (Smartphone, iPad hochkant) wie im Prototyp
const COMPACT_POPUP_WIDTH = 270

/** Feld, Popup und sichtbarer Bereich (ohne Bildschirmtastatur) für scrollToFitBelow. */
function popupPosition(field, popup) {
  const rect = field.getBoundingClientRect()
  const viewport = window.visualViewport
  const viewTop = viewport?.offsetTop ?? 0
  return {
    left: rect.left,
    width: rect.width,
    fieldTop: rect.top,
    fieldBottom: rect.bottom,
    popupHeight: popup.offsetHeight,
    viewTop,
    viewBottom: viewTop + (viewport?.height ?? window.innerHeight),
    gap: POPUP_GAP,
    edge: VIEWPORT_EDGE,
  }
}

// Höchstens so oft wird Platz geschaffen (der Dialog kann dabei wachsen und sich verschieben)
const MAX_FIT_ATTEMPTS = 3

/** Nächster Vorfahr mit eigenem Scrollbereich (z. B. der Dialog). */
function scrollContainerOf(element) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (SCROLLABLE.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

/**
 * Scrollt den Bereich um das Feld, bis der Kalender darunter ganz sichtbar ist (das Feld bleibt sichtbar).
 * Reicht der Inhalt dafür nicht, bekommt der Bereich vorübergehend unten Platz dazu.
 * Gibt eine Funktion zurück, die diesen Platz wieder entfernt.
 */
function scrollToMakeRoom(field, popup) {
  const container = scrollContainerOf(field)
  if (!container) return () => {}
  const originalPadding = container.style.paddingBottom
  const basePadding = parseFloat(getComputedStyle(container).paddingBottom) || 0
  let extraPadding = 0

  for (let attempt = 0; attempt < MAX_FIT_ATTEMPTS; attempt++) {
    const needed = scrollToFitBelow(popupPosition(field, popup))
    if (needed <= 0) break
    const scrollRoom = container.scrollHeight - container.clientHeight - container.scrollTop
    if (scrollRoom >= needed) {
      container.scrollTop += needed
      break
    }
    // Ein zentrierter Dialog, der wächst, rückt nur um die Hälfte nach oben – daher doppelt
    extraPadding += 2 * (needed - scrollRoom)
    container.style.paddingBottom = `${basePadding + extraPadding}px`
  }
  return () => {
    container.style.paddingBottom = originalPadding
  }
}

/**
 * Datumsfeld mit eigenem Kalender. Der Wert ist "YYYY-MM-DD", leer ('') oder – solange
 * ein getipptes Datum unvollständig ist – der getippte Text (die Formularprüfung meldet ihn als ungültig).
 * onChange erhält wie bei einem Eingabefeld { target: { name, value } }.
 */
export function useDatePicker({ name, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  // Mit Tastatur oder Icon geöffnet: Fokus direkt in den Kalender
  const [focusCalendar, setFocusCalendar] = useState(false)
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const popupRef = useRef(null)

  const text = isIsoDate(value) ? formatGermanDate(value) : value
  const emit = (next) => onChange({ target: { name, value: next } })

  function open({ focus = false } = {}) {
    setFocusCalendar(focus)
    setIsOpen(true)
  }

  function close({ returnFocus = false } = {}) {
    setIsOpen(false)
    if (returnFocus) inputRef.current?.focus()
  }

  const toggle = () => (isOpen ? close() : open({ focus: true }))

  function selectDate(iso) {
    emit(iso)
    close({ returnFocus: true })
  }

  function clear() {
    emit('')
    close({ returnFocus: true })
  }

  function handleTextChange(event) {
    const typed = event.target.value
    emit(typed.trim() ? (parseGermanDate(typed) ?? typed) : '')
  }

  function handleInputKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      open({ focus: true })
    } else if (event.key === 'Escape' && isOpen) {
      // Nur den Kalender schließen, nicht den umgebenden Dialog
      event.stopPropagation()
      close()
    }
  }

  // Fokus wandert per Tab aus dem Feld samt Kalender heraus -> schließen
  function handleBlur(event) {
    if (event.relatedTarget && !containerRef.current?.contains(event.relatedTarget)) close()
  }

  useEffect(() => {
    if (!isOpen) return undefined
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  // Bei jeder Breite direkt unter dem Feld – das Feld wird nie verdeckt. Kompakt 270 px breit, sonst so breit
  // wie das Feld. Passt der Kalender nicht, scrollt der umgebende Bereich (z. B. der Dialog), notfalls mit
  // vorübergehendem Platz unten; nur wenn das Feld sonst verschwände, scrollt der Kalender in sich. `fixed`, damit er nicht vom scrollenden Dialog abgeschnitten wird.
  useLayoutEffect(() => {
    if (!isOpen) return undefined
    let removeRoom = null

    function place() {
      const field = inputRef.current?.parentElement // umrandetes Feld von TextInput
      const popup = popupRef.current
      if (!field || !popup) return
      removeRoom ??= scrollToMakeRoom(field, popup)
      const position = popupPosition(field, popup)
      const top = position.fieldBottom + POPUP_GAP
      Object.assign(popup.style, {
        left: `${position.left}px`,
        width: `${isCompactViewport() ? COMPACT_POPUP_WIDTH : position.width}px`,
        top: `${top}px`,
        maxHeight: `${position.viewBottom - position.edge - top}px`,
      })
    }

    place()
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place)
    resizeObserver?.observe(popupRef.current)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    // Bildschirmtastatur auf dem Smartphone verkleinert den sichtbaren Bereich
    window.visualViewport?.addEventListener('resize', place)
    return () => {
      removeRoom?.()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      window.visualViewport?.removeEventListener('resize', place)
    }
  }, [isOpen])

  return {
    text,
    selectedDate: isIsoDate(value) ? value : null,
    isOpen,
    focusCalendar,
    containerRef,
    inputRef,
    popupRef,
    open,
    close,
    toggle,
    selectDate,
    clear,
    handleTextChange,
    handleInputKeyDown,
    handleBlur,
  }
}
