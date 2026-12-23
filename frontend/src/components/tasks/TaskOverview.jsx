import { useState } from 'react'
import PageHeader from '../layout/PageHeader'
import FormAlert from '../ui/FormAlert'
import { useTasks } from '../../hooks/useTasks'
import { filterByView } from '../../utils/taskViews'
import AddTaskButton from './AddTaskButton'
import DeleteTaskDialog from './DeleteTaskDialog'
import ModuleFilterSelect from './ModuleFilterSelect'
import TaskFormDialog from './TaskFormDialog'
import TaskViewSelect from './TaskViewSelect'
import TasksContent from './TasksContent'

export const TASKS_HEADING = 'Alle Aufgaben'
const MODULE_EMPTY_TEXT = 'Für dieses Modul gibt es noch keine Aufgaben.'

/**
 * Aufgabenliste mit Dialogen zum Anlegen, Bearbeiten und Löschen.
 * Mit `moduleId` nur die Aufgaben dieses Moduls (im Modulfilter gewählt und im Dialog vorausgewählt).
 * Mit `view` nur die passenden Aufgaben; nach Erledigen oder neuer Frist verschwinden nicht mehr passende sofort.
 */
export default function TaskOverview({ moduleId, filterModule, modules, modulesLoading, onModuleChange, view, onViewChange }) {
  const { tasks, loading, error, reload, createTask, updateTask, changeTaskStatus, deleteTask } = useTasks(moduleId)
  // null | { type: 'create' } | { type: 'edit' | 'delete', task }
  const [dialog, setDialog] = useState(null)
  const [statusError, setStatusError] = useState(null)

  const openCreate = () => setDialog({ type: 'create' })
  const openEdit = (task) => setDialog({ type: 'edit', task })
  const openDelete = (task) => setDialog({ type: 'delete', task })
  const closeDialog = () => setDialog(null)

  async function handleStatusChange(task, status) {
    setStatusError(null)
    try {
      await changeTaskStatus(task.id, status)
    } catch (changeError) {
      setStatusError(changeError.message)
    }
  }

  // Im leeren Zustand trägt die Hinweisfläche den Button; kein zweiter in der Kopfzeile.
  const isEmpty = !loading && !error && tasks.length === 0
  const shownTasks = filterByView(tasks, view)
  const hasModules = modules.length > 0
  const formDialogProps = { modules, modulesLoading, onClose: closeDialog }

  return (
    <>
      <PageHeader title={TASKS_HEADING} action={!isEmpty && <AddTaskButton onClick={openCreate} />} />
      {/* Statusfilter wie der Modulfilter nur mit Modulen – und immer, solange eine Ansicht aktiv ist. */}
      {(hasModules || view) && (
        <div className="mt-4 flex gap-3">
          {hasModules && <ModuleFilterSelect modules={modules} value={moduleId} onChange={onModuleChange} />}
          <TaskViewSelect value={view?.value} onChange={onViewChange} />
        </div>
      )}
      {statusError && (
        <div className="mt-4">
          <FormAlert message={statusError} />
        </div>
      )}
      <TasksContent
        tasks={shownTasks}
        loading={loading}
        error={error}
        onRetry={reload}
        onAdd={openCreate}
        emptyText={moduleId ? MODULE_EMPTY_TEXT : undefined}
        emptyView={tasks.length > 0 ? view : null}
        onEdit={openEdit}
        onDelete={openDelete}
        onStatusChange={handleStatusChange}
      />

      {dialog?.type === 'create' && (
        <TaskFormDialog {...formDialogProps} defaultModuleId={filterModule?.id} onSubmit={createTask} />
      )}
      {dialog?.type === 'edit' && (
        <TaskFormDialog
          {...formDialogProps}
          task={dialog.task}
          onSubmit={(payload) => updateTask(dialog.task.id, payload)}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteTaskDialog task={dialog.task} onConfirm={() => deleteTask(dialog.task.id)} onClose={closeDialog} />
      )}
    </>
  )
}
