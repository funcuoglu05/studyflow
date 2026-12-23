import { Pencil, Trash2 } from 'lucide-react'
import IconButton from '../ui/IconButton'
import DeadlinePill from './DeadlinePill'
import StatusMenu from './StatusMenu'
import UrgencyBadge from './UrgencyBadge'
import { NO_MODULE_LABEL, ROW_TITLE_BUTTON_CLASSES } from './taskStyles'

// Kompakte Aktions-Buttons wie im Prototyp (Tippfläche 36 px)
const ACTION_BUTTON = { sizeClassName: 'size-9', iconClassName: 'size-5' }

/**
 * Aufgabe als kompakte Karte (Smartphone): Titel, Modul, darunter Frist, Status und Dringlichkeit.
 * Ein Tipp irgendwo auf die Karte öffnet "Aufgabe bearbeiten" (Klickfläche des Titels); Status, Stift und Mülleimer nicht.
 */
export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <li className="relative rounded-2xl border border-border-soft bg-white px-2.5 py-2.5 transition-colors hover:bg-accent/8">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 pt-0.5">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`„${task.title}“ bearbeiten`}
            className={`text-[15px] font-bold leading-5 text-ink ${ROW_TITLE_BUTTON_CLASSES}`}
          >
            {task.title}
          </button>
          <p className="mt-0.5 text-xs leading-[18px] text-ink-muted wrap-break-word">{task.module?.name ?? NO_MODULE_LABEL}</p>
        </div>
        <div className="relative -mr-1.5 -mt-0.5 flex shrink-0">
          <IconButton icon={Pencil} label={`Aufgabe „${task.title}“ bearbeiten`} onClick={() => onEdit(task)} {...ACTION_BUTTON} />
          <IconButton icon={Trash2} label={`Aufgabe „${task.title}“ löschen`} onClick={() => onDelete(task)} {...ACTION_BUTTON} />
        </div>
      </div>
      {/* Frist und Status so breit wie ihr Inhalt, die Dringlichkeit füllt den Rest (höchstens 160 px).
          Nur wenn die Zeile zu schmal ist, rutscht die Dringlichkeit in eine zweite Zeile. */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        <DeadlinePill task={task} />
        <StatusMenu task={task} onChange={onStatusChange} compact />
        <UrgencyBadge urgency={task.urgency} compact className="max-w-40 grow" />
      </div>
    </li>
  )
}
