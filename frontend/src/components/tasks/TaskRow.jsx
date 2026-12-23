import { Pencil, Trash2 } from 'lucide-react'
import IconButton from '../ui/IconButton'
import DeadlineLabel from './DeadlineLabel'
import StatusMenu from './StatusMenu'
import UrgencyBadge from './UrgencyBadge'
import { NO_MODULE_LABEL, TASK_GRID_COLUMNS, TASK_TABLE_SPACING, ROW_TITLE_BUTTON_CLASSES } from './taskStyles'

// Aktions-Buttons zwischen 768 und 1023 px etwas kleiner, ab 1024 px wie bisher
const ACTION_BUTTON = { sizeClassName: 'size-9 lg:size-11', iconClassName: 'size-5 lg:size-6' }

/**
 * Zeile der Aufgabentabelle (ab 768 px); auf dem Smartphone zeigt TaskList stattdessen TaskCard.
 * Ein Klick irgendwo in die Zeile öffnet "Aufgabe bearbeiten" (Klickfläche des Titels); Status, Stift und Mülleimer nicht.
 */
export default function TaskRow({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <li className={`relative grid items-center rounded-2xl border border-border-soft bg-white py-3 transition-colors hover:bg-accent/8 ${TASK_TABLE_SPACING} ${TASK_GRID_COLUMNS}`}>
      {/* Bis 1023 px Titel und Modul übereinander in einer Spalte, ab 1024 px zwei Spalten */}
      <div className="min-w-0 lg:contents">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`„${task.title}“ bearbeiten`}
          className={`font-bold text-ink ${ROW_TITLE_BUTTON_CLASSES}`}
        >
          {task.title}
        </button>
        <p className="text-ink-muted wrap-break-word">{task.module?.name ?? NO_MODULE_LABEL}</p>
      </div>
      <div>
        <DeadlineLabel task={task} />
      </div>
      <StatusMenu task={task} onChange={onStatusChange} />
      <div>
        <UrgencyBadge urgency={task.urgency} />
      </div>
      <div className="relative flex justify-end gap-1">
        <IconButton icon={Pencil} label={`Aufgabe „${task.title}“ bearbeiten`} onClick={() => onEdit(task)} {...ACTION_BUTTON} />
        <IconButton icon={Trash2} label={`Aufgabe „${task.title}“ löschen`} onClick={() => onDelete(task)} {...ACTION_BUTTON} />
      </div>
    </li>
  )
}
