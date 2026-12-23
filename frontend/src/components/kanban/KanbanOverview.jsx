import { ListChecks } from 'lucide-react'
import { useState } from 'react'
import { useKanbanBoard } from '../../hooks/useKanbanBoard'
import PageHeader from '../layout/PageHeader'
import AddTaskButton from '../tasks/AddTaskButton'
import ModuleFilterSelect from '../tasks/ModuleFilterSelect'
import TaskFormDialog from '../tasks/TaskFormDialog'
import TasksLoading from '../tasks/TasksLoading'
import EmptyState from '../ui/EmptyState'
import FormAlert from '../ui/FormAlert'
import LoadError from '../ui/LoadError'
import KanbanBoard from './KanbanBoard'

export const KANBAN_HEADING = 'Kanban-Board'
const EMPTY_TEXT = 'Lege deine erste Aufgabe an und verschiebe sie dann zwischen To Do, In Progress und Done.'

/**
 * Kanban-Board mit Modulfilter rechts neben der Überschrift, Hinweis bei fehlgeschlagenem Speichern
 * und den Dialogen "Aufgabe bearbeiten" (Klick auf eine Karte) bzw. "Neue Aufgabe" (ohne Aufgaben).
 */
export default function KanbanOverview({ moduleId, filterModule, modules, modulesLoading, onModuleChange }) {
  const { tasks, columns, loading, error, reload, createTask, updateTask, moveTask, moveError } = useKanbanBoard(moduleId)
  // null | { type: 'create' } | { type: 'edit', task }
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)
  const formDialogProps = { modules, modulesLoading, onClose: closeDialog }
  // Noch gar keine Aufgaben: Hinweisfläche mit "Neue Aufgabe" statt leerer Spalten
  const hasNoTasks = !moduleId && !loading && !error && tasks.length === 0
  const filter = modules.length > 0 && !hasNoTasks && (
    <div className="w-34 md:w-70">
      <ModuleFilterSelect modules={modules} value={moduleId} onChange={onModuleChange} compact />
    </div>
  )

  return (
    <>
      <PageHeader title={KANBAN_HEADING} action={filter} />
      {moveError && (
        <div className="mt-4">
          <FormAlert message={moveError} />
        </div>
      )}
      {loading && <TasksLoading />}
      {!loading && error && <LoadError message={error} onRetry={reload} />}
      {hasNoTasks && (
        <EmptyState
          icon={ListChecks}
          title="Noch keine Aufgaben"
          text={EMPTY_TEXT}
          action={<AddTaskButton onClick={() => setDialog({ type: 'create' })} />}
        />
      )}
      {!loading && !error && !hasNoTasks && (
        <KanbanBoard columns={columns} modules={modules} onMove={moveTask} onEdit={(task) => setDialog({ type: 'edit', task })} />
      )}

      {dialog?.type === 'create' && (
        <TaskFormDialog {...formDialogProps} defaultModuleId={filterModule?.id} onSubmit={createTask} />
      )}
      {dialog?.type === 'edit' && (
        <TaskFormDialog {...formDialogProps} task={dialog.task} onSubmit={(payload) => updateTask(dialog.task.id, payload)} />
      )}
    </>
  )
}
