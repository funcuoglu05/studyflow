import { useDraggable } from '@dnd-kit/core'
import { SOLID_CARD_HOVER } from '../ui/cardStyles'
import { ROW_TITLE_BUTTON_CLASSES } from '../tasks/taskStyles'
import KanbanCardView from './KanbanCardView'
import KanbanStatusMenu from './KanbanStatusMenu'
import { KANBAN_CARD_CLASSES, KANBAN_TITLE_CLASSES } from './kanbanStyles'

/**
 * Ziehbare Karte: überall mit Maus oder (nach kurzem Halten) Finger anfassen, auch auf der Pill. Ein Klick öffnet
 * "Aufgabe bearbeiten" (Klickfläche des Titels wie bei TaskRow, auch über dem Modul-Symbol); die Dringlichkeits-Pill
 * öffnet die Status-Auswahl. Die Karte selbst ist kein zusätzliches Tastatur-Ziel: Per Tastatur gilt die Pill.
 */
export default function KanbanCard({ task, module, onEdit, onStatusChange, autoFocus, onAutoFocused }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id, data: { task } })

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      data-task-id={task.id}
      className={`relative touch-manipulation select-none transition-colors [-webkit-touch-callout:none] ${KANBAN_CARD_CLASSES} ${SOLID_CARD_HOVER} ${isDragging ? 'opacity-40' : ''}`}
    >
      <KanbanCardView
        task={task}
        module={module}
        pill={<KanbanStatusMenu task={task} onChange={onStatusChange} autoFocus={autoFocus} onAutoFocused={onAutoFocused} />}
        title={
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`„${task.title}“ bearbeiten`}
            className={`${KANBAN_TITLE_CLASSES} ${ROW_TITLE_BUTTON_CLASSES}`}
          >
            {task.title}
          </button>
        }
      />
    </li>
  )
}
