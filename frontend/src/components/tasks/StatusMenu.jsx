import { ChevronDown } from 'lucide-react'
import { useDropdownMenu } from '../../hooks/useDropdownMenu'
import { getStatusOption } from '../../utils/taskDisplay'
import StatusMenuItems from './StatusMenuItems'
import { CARD_PILL_CLASSES, TONE_CLASSES } from './taskStyles'

const TRIGGER_SIZES = Object.freeze({
  regular: { root: '', button: 'inline-flex items-center gap-1 whitespace-nowrap rounded-full py-1 pl-4 pr-2.5 text-sm font-bold', menuTop: 'top-10' },
  compact: { root: 'flex shrink-0', button: CARD_PILL_CLASSES, menuTop: 'top-8' },
})

/** Status-Pill; ein Klick öffnet die Auswahl der drei Status. `compact`: kleine Pill der Aufgabenkarte. */
export default function StatusMenu({ task, onChange, compact = false, className = '' }) {
  const sizes = compact ? TRIGGER_SIZES.compact : TRIGGER_SIZES.regular
  const { open, toggle, close, containerRef, triggerRef } = useDropdownMenu()
  const current = getStatusOption(task.status)

  function select(status) {
    close()
    if (status !== task.status) onChange(task, status)
  }

  return (
    <div ref={containerRef} className={`relative ${sizes.root} ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Status von „${task.title}“: ${current.label}. Ändern`}
        className={`${sizes.button} transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 ${TONE_CLASSES[current.tone]}`}
      >
        {current.label}
        <ChevronDown aria-hidden="true" className={compact ? 'size-3.5 shrink-0' : 'size-4'} strokeWidth={2.25} />
      </button>
      {open && <StatusMenuItems status={task.status} onSelect={select} className={`absolute left-0 ${sizes.menuTop}`} />}
    </div>
  )
}
