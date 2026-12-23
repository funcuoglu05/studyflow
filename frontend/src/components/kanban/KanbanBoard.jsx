import { DndContext, DragOverlay, MouseSensor, pointerWithin, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useCallback, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { announceMove, KANBAN_ANNOUNCEMENTS, KANBAN_SCREEN_READER_INSTRUCTIONS } from './kanbanAnnouncements'
import KanbanCardView from './KanbanCardView'
import KanbanColumn from './KanbanColumn'
import KanbanUrgencyPill from './KanbanUrgencyPill'
import { KANBAN_CARD_CLASSES, KANBAN_TITLE_CLASSES } from './kanbanStyles'

// Maus: Ziehen erst ab 8 px, damit ein Klick die Karte öffnet. Finger: erst nach 250 ms Halten, sonst scrollt die Seite.
const MOUSE_ACTIVATION = Object.freeze({ distance: 8 })
const TOUCH_ACTIVATION = Object.freeze({ delay: 250, tolerance: 5 })
const ACCESSIBILITY = Object.freeze({ announcements: KANBAN_ANNOUNCEMENTS, screenReaderInstructions: KANBAN_SCREEN_READER_INSTRUCTIONS })

/**
 * Drei Spalten (To Do, In Progress, Done). Karte in eine andere Spalte ziehen oder über die Dringlichkeits-Pill
 * den Status wählen: `onMove(task, status)`. Ablegen in derselben Spalte oder daneben ändert nichts.
 * Ab 1024 px füllen die Spalten die Höhe bis vor die Wellen und scrollen einzeln; darunter scrollt die Seite.
 */
export default function KanbanBoard({ columns, modules, onMove, onEdit }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: MOUSE_ACTIVATION }),
    useSensor(TouchSensor, { activationConstraint: TOUCH_ACTIVATION }),
  )
  // Gezogene Karte ({ task, height }) und die Karte, die nach einem Wechsel per Menü den Fokus zurückbekommt
  const [dragging, setDragging] = useState(null)
  const [focusTaskId, setFocusTaskId] = useState(null)
  const [message, setMessage] = useState('')
  const modulesById = useMemo(() => new Map(modules.map((module) => [module.id, module])), [modules])
  const clearFocusTask = useCallback(() => setFocusTaskId(null), [])
  // Symbol über die Modulliste; ohne gefundenes Modul das neutrale Symbol
  const moduleOf = (task) => modulesById.get(task.moduleId) ?? { id: task.moduleId }

  function handleDragStart({ active }) {
    setDragging({ task: active.data.current.task, height: active.rect.current.initial?.height })
  }

  function handleDragEnd({ active, over }) {
    setDragging(null)
    if (over) onMove(active.data.current.task, over.id)
  }

  function handleStatusChange(task, status) {
    if (!onMove(task, status)) return
    setFocusTaskId(task.id)
    setMessage(announceMove(task, status))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={ACCESSIBILITY}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      {/* Ab 1024 px bis kurz vor die Wellen; -mb wie beim Dashboard, damit die Seite selbst nicht scrollt */}
      <div className="mt-4 grid gap-2.5 md:grid-cols-3 md:gap-3 lg:-mb-36 lg:mt-6 lg:h-[calc(100dvh-18.5rem)] lg:min-h-96 lg:gap-5">
        {columns.map((column) => (
          <KanbanColumn
            key={column.value}
            column={column}
            moduleOf={moduleOf}
            dragging={dragging}
            focusTaskId={focusTaskId}
            onFocused={clearFocusTask}
            onEdit={onEdit}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
      {createPortal(
        <DragOverlay dropAnimation={null}>
          {dragging && (
            <div className={`cursor-grabbing shadow-card ${KANBAN_CARD_CLASSES}`}>
              <KanbanCardView
                task={dragging.task}
                module={moduleOf(dragging.task)}
                title={<p className={`wrap-break-word ${KANBAN_TITLE_CLASSES}`}>{dragging.task.title}</p>}
                pill={<KanbanUrgencyPill task={dragging.task} />}
              />
            </div>
          )}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  )
}
