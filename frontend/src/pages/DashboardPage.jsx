import { useRef, useState } from 'react'
import DashboardDialogs from '../components/dashboard/DashboardDialogs'
import DashboardHeading from '../components/dashboard/DashboardHeading'
import DashboardOverview from '../components/dashboard/DashboardOverview'
import DoneToast from '../components/dashboard/DoneToast'
import PageHeader from '../components/layout/PageHeader'
import AddTaskButton from '../components/tasks/AddTaskButton'
import FormAlert from '../components/ui/FormAlert'
import LoadError from '../components/ui/LoadError'
import { useAuth } from '../hooks/useAuth'
import { useDashboard } from '../hooks/useDashboard'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useUndoableCompletion } from '../hooks/useUndoableCompletion'

export const DASHBOARD_TITLE = 'Dashboard – StudyFlow'

export default function DashboardPage() {
  useDocumentTitle(DASHBOARD_TITLE)
  const { user } = useAuth()
  const { dashboard, modules, loading, error, refreshError, reload, ...actions } = useDashboard()
  const completion = useUndoableCompletion({ saveStatus: actions.saveTaskStatus, refresh: actions.refresh })
  // null | { type: 'create' } | { type: 'edit' | 'delete', task }
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)
  const notice = completion.error ?? refreshError
  const deadlinesHeading = useRef(null)

  // Erst löschen (Fenster zeigt "Wird gelöscht…" bzw. den Fehler); nach Erfolg schließt das Fenster und die
  // Zeile verlässt die Liste mit der Abhak-Animation. Danach Fokus auf die Überschrift "Nächste Abgaben".
  async function deleteTask(task) {
    await actions.deleteTask(task.id)
    completion.removeDeleted(task).then(() => deadlinesHeading.current?.focus())
  }

  return (
    // Ab 1024 px ohne Scrollen bei 1280 × 800 (NF-03): weniger Abstand zum Wellen-Hintergrund als auf anderen Seiten.
    <div className="lg:-mb-36">
      <PageHeader
        title={<DashboardHeading name={user.name} />}
        action={<AddTaskButton onClick={() => setDialog({ type: 'create' })} />}
      />
      {notice && (
        <div className="mt-4">
          <FormAlert message={notice} />
        </div>
      )}
      {loading && (
        <p role="status" className="mt-10 text-center text-lg text-ink-muted">
          Übersicht wird geladen…
        </p>
      )}
      {!loading && error && <LoadError message={error} onRetry={reload} />}
      {!loading && !error && (
        <DashboardOverview
          dashboard={dashboard}
          modules={modules}
          pendingTaskId={completion.pendingTaskId}
          completionAnimation={completion.animation}
          deadlinesHeadingRef={deadlinesHeading}
          onComplete={completion.complete}
          onEdit={(task) => setDialog({ type: 'edit', task })}
          onDelete={(task) => setDialog({ type: 'delete', task })}
        />
      )}
      <DoneToast
        completed={completion.completed}
        pending={Boolean(completion.pendingTaskId)}
        onUndo={completion.undo}
        onDismiss={completion.dismiss}
        focusAfterTimeoutRef={deadlinesHeading}
      />
      <DashboardDialogs
        dialog={dialog}
        modules={modules}
        onCreate={actions.createTask}
        onUpdate={actions.updateTask}
        onDelete={deleteTask}
        onClose={closeDialog}
      />
    </div>
  )
}
