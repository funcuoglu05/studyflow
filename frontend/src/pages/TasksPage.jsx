import { useState } from 'react'
import PageHeader from '../components/layout/PageHeader'
import AddTaskButton from '../components/tasks/AddTaskButton'
import TaskFormDialog from '../components/tasks/TaskFormDialog'
import TasksContent from '../components/tasks/TasksContent'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import FormAlert from '../components/ui/FormAlert'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useModules } from '../hooks/useModules'
import { useTasks } from '../hooks/useTasks'

export const TASKS_TITLE = 'Aufgaben – StudyFlow'

export default function TasksPage() {
  useDocumentTitle(TASKS_TITLE)
  const { tasks, loading, error, reload, createTask, updateTask, changeTaskStatus, deleteTask } = useTasks()
  const { modules, loading: modulesLoading } = useModules()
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
  const formDialogProps = { modules, modulesLoading, onClose: closeDialog }

  return (
    <>
      <PageHeader title="Alle Aufgaben" action={!isEmpty && <AddTaskButton onClick={openCreate} />} />
      {statusError && (
        <div className="mt-4">
          <FormAlert message={statusError} />
        </div>
      )}
      <TasksContent
        tasks={tasks}
        loading={loading}
        error={error}
        onRetry={reload}
        onAdd={openCreate}
        onEdit={openEdit}
        onDelete={openDelete}
        onStatusChange={handleStatusChange}
      />

      {dialog?.type === 'create' && <TaskFormDialog {...formDialogProps} onSubmit={createTask} />}
      {dialog?.type === 'edit' && (
        <TaskFormDialog
          {...formDialogProps}
          task={dialog.task}
          onSubmit={(payload) => updateTask(dialog.task.id, payload)}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Aufgabe löschen?"
          message={`„${dialog.task.title}“ wird dauerhaft gelöscht.`}
          confirmLabel="Löschen"
          pendingLabel="Wird gelöscht…"
          onConfirm={() => deleteTask(dialog.task.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}
