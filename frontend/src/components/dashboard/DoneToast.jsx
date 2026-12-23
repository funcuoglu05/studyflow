import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import IconButton from '../ui/IconButton'

/** Nach dieser Zeit schließt sich die Meldung von selbst (wie im Prototyp). */
export const DONE_TOAST_DURATION_MS = 5000

/**
 * Meldung "Aufgabe erledigt" mit "Rückgängig". Der Bereich mit role="status" bleibt immer im DOM,
 * damit Screenreader die Meldung beim Erscheinen vorlesen. Der Fokus springt auf "Rückgängig",
 * weil die erledigte Zeile (mit dem fokussierten Kästchen) aus der Liste verschwindet.
 *
 * Nach DONE_TOAST_DURATION_MS schließt sie sich selbst. Die Zeit läuft nicht, solange die Maus darauf
 * liegt oder "Rückgängig" gespeichert wird, und beginnt danach (wie bei jeder neuen Meldung) neu.
 * Lag der Fokus beim automatischen Schließen in der Meldung, geht er auf focusAfterTimeoutRef.
 */
export default function DoneToast({ completed, pending, onUndo, onDismiss, focusAfterTimeoutRef }) {
  const toastRef = useRef(null)
  const undoRef = useRef(null)
  // Die Meldung, über der die Maus liegt: eine neue Meldung gilt so nie als "überfahren"
  const [hoveredToast, setHoveredToast] = useState(null)
  const paused = pending || (completed !== null && hoveredToast === completed)

  // Aktuelle Callbacks merken, damit ein neues Rendern der Seite den Timer nicht neu startet
  const latest = useRef({ onDismiss, focusAfterTimeoutRef })
  useEffect(() => {
    latest.current = { onDismiss, focusAfterTimeoutRef }
  })

  useEffect(() => {
    if (completed) undoRef.current?.focus()
  }, [completed])

  useEffect(() => {
    if (!completed || paused) return undefined
    const timer = setTimeout(() => {
      const hadFocus = toastRef.current?.contains(document.activeElement)
      latest.current.onDismiss()
      if (hadFocus) latest.current.focusAfterTimeoutRef?.current?.focus()
    }, DONE_TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [completed, paused])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 lg:bottom-8">
      {completed && (
        <div
          ref={toastRef}
          onMouseEnter={() => setHoveredToast(completed)}
          onMouseLeave={() => setHoveredToast(null)}
          className="pointer-events-auto flex items-center gap-3 rounded-full border border-border-soft bg-white py-1.5 pl-5 pr-1.5 shadow-card"
        >
          <span className="font-bold text-ink">Aufgabe erledigt</span>
          <button
            ref={undoRef}
            type="button"
            onClick={onUndo}
            disabled={pending}
            className="rounded-full px-3 py-1.5 font-bold text-accent hover:bg-icon-bg/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 disabled:opacity-60"
          >
            Rückgängig
          </button>
          <IconButton icon={X} label="Meldung schließen" onClick={onDismiss} sizeClassName="size-9" iconClassName="size-5" />
        </div>
      )}
    </div>
  )
}
