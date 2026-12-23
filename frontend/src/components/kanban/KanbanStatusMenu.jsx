import { useEffect } from 'react'
import { useAnchoredMenu } from '../../hooks/useAnchoredMenu'
import { useDropdownMenu } from '../../hooks/useDropdownMenu'
import { getUrgencyOption } from '../../utils/taskDisplay'
import StatusMenuItems from '../tasks/StatusMenuItems'
import KanbanUrgencyPill from './KanbanUrgencyPill'

const statusMenuLabel = (task) => {
  const urgency = getUrgencyOption(task.urgency)
  return `Status von „${task.title}“ ändern${urgency ? `, Dringlichkeit: ${urgency.label}` : ''}`
}

/**
 * Dringlichkeits-Pill der Kanban-Karte als Auslöser der Status-Auswahl (wie im Prototyp; Alternative zum Ziehen,
 * auch per Tastatur). Das Menü liegt `fixed` unter der Pill (rechtsbündig, unten ohne Platz darüber), damit die
 * scrollende Spalte es nicht abschneidet. Geöffnet hebt z-50 es über alle Karten, Spalten und die Menüleiste.
 * `autoFocus`: Nach einem Wechsel sitzt die Karte in einer anderen Spalte; der Fokus kehrt auf die Pill zurück.
 */
export default function KanbanStatusMenu({ task, onChange, autoFocus = false, onAutoFocused }) {
  const { open, toggle, close, containerRef, triggerRef } = useDropdownMenu()
  const menuRef = useAnchoredMenu(open, triggerRef)

  useEffect(() => {
    if (!autoFocus) return
    triggerRef.current?.focus()
    onAutoFocused?.()
  }, [autoFocus, onAutoFocused, triggerRef])

  function select(status) {
    close()
    // Gleicher Status: nichts senden, Fokus zurück auf die Pill (sonst sitzt die Karte in einer anderen Spalte, siehe autoFocus)
    if (status === task.status) triggerRef.current?.focus()
    else onChange(task, status)
  }

  return (
    // z-1: über der Klickfläche des Titels, die die ganze Karte bedeckt; geöffnet z-50 über allem
    <div ref={containerRef} className={`relative flex shrink-0 ${open ? 'z-50' : 'z-1'}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={statusMenuLabel(task)}
        className="flex cursor-pointer rounded-full transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30"
      >
        <KanbanUrgencyPill task={task} />
      </button>
      {open && <StatusMenuItems menuRef={menuRef} status={task.status} onSelect={select} className="fixed left-0 top-0" />}
    </div>
  )
}
