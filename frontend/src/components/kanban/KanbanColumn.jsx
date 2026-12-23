import { useDroppable } from '@dnd-kit/core'
import { useId } from 'react'
import DropPlaceholder from './DropPlaceholder'
import KanbanCard from './KanbanCard'

// Schmaler, sichtbarer Scrollbalken der Spalte (nur ab 1024 px scrollt die Spalte selbst)
const COLUMN_SCROLL = 'lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[scrollbar-color:var(--color-wave-purple)_transparent] lg:[scrollbar-width:thin]'

/**
 * Spalte eines Status mit Überschrift "To Do (3)" und Ablagefläche fürs Ziehen.
 * `moduleOf(task)`: Modul für das Symbol. `dragging`: gerade gezogene Karte ({ task, height }); andere Spalten zeigen dann eine Ablagefläche in Kartengröße.
 */
export default function KanbanColumn({ column, moduleOf, dragging, focusTaskId, onFocused, onEdit, onStatusChange }) {
  const headingId = useId()
  const { setNodeRef, isOver } = useDroppable({ id: column.value })
  const isEmpty = column.tasks.length === 0
  const showsDropTarget = Boolean(dragging) && dragging.task.status !== column.value && !isEmpty

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      data-status={column.value}
      className={`flex flex-col rounded-panel border p-2 shadow-panel transition-colors lg:min-h-0 lg:p-3.5 lg:pt-4 ${
        isOver ? 'border-accent/40 bg-[color-mix(in_srgb,var(--color-accent)_7%,white)]' : 'border-border-soft/80 bg-white/75'
      }`}
    >
      <h2 id={headingId} className="px-1 text-[17px]/6 font-bold text-ink lg:px-2 lg:text-[26px]/8">
        {column.label} ({column.tasks.length})
      </h2>
      <ul className={`mt-1.5 space-y-1.5 lg:-mx-1 lg:mt-3.5 lg:space-y-4.5 lg:px-1 lg:pb-1 ${COLUMN_SCROLL}`}>
        {column.tasks.map((task) => (
          <KanbanCard
            key={task.id}
            task={task}
            module={moduleOf(task)}
            onEdit={onEdit}
            onStatusChange={onStatusChange}
            autoFocus={focusTaskId === task.id}
            onAutoFocused={onFocused}
          />
        ))}
        {isEmpty && <DropPlaceholder withHint height={dragging?.height} />}
        {showsDropTarget && <DropPlaceholder height={dragging.height} />}
      </ul>
    </section>
  )
}
