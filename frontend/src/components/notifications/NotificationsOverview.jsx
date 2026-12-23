import { Bell } from 'lucide-react'
import { useState } from 'react'
import { updateTask } from '../../api/tasksService'
import { useModules } from '../../hooks/useModules'
import { useNotificationActions } from '../../hooks/useNotificationActions'
import { useNotifications } from '../../hooks/useNotifications'
import { NOTIFICATION_FILTERS } from '../../utils/notificationDisplay'
import PageHeader from '../layout/PageHeader'
import TaskFormDialog from '../tasks/TaskFormDialog'
import EmptyState from '../ui/EmptyState'
import FormAlert from '../ui/FormAlert'
import LoadError from '../ui/LoadError'
import MarkAllReadButton from './MarkAllReadButton'
import NotificationsCard from './NotificationsCard'

export const NOTIFICATIONS_HEADING = 'Benachrichtigungen'
const DESCRIPTION = 'Deine Erinnerungen und anstehenden Abgabefristen auf einen Blick.'
const EMPTY_TEXT = 'Du hast gerade keine überfälligen oder bald fälligen Aufgaben.'

/**
 * Benachrichtigungen (FA-14, US-14) aus der gemeinsamen Quelle der Glocke. Öffnen eines Hinweises
 * markiert ihn als gelesen und zeigt "Aufgabe bearbeiten"; nach dem Speichern lädt die Quelle neu.
 */
export default function NotificationsOverview() {
  const { notifications, unreadCount, loading, error, refresh, markRead } = useNotifications()
  const { markError, markingAll, markOneRead, markAllRead } = useNotificationActions(markRead)
  const { modules, loading: modulesLoading } = useModules()
  const [filter, setFilter] = useState(NOTIFICATION_FILTERS.ALL)
  const [editingTask, setEditingTask] = useState(null)
  const ready = !loading && !error

  function openNotification(notification) {
    markOneRead(notification)
    setEditingTask(notification.task)
  }

  return (
    <>
      <PageHeader
        title={NOTIFICATIONS_HEADING}
        description={DESCRIPTION}
        action={<MarkAllReadButton onClick={markAllRead} disabled={!ready || unreadCount === 0 || markingAll} />}
      />
      {markError && (
        <div className="mt-4">
          <FormAlert message={markError} />
        </div>
      )}
      {loading && (
        <p role="status" className="mt-10 text-center text-lg text-ink-muted">
          Benachrichtigungen werden geladen…
        </p>
      )}
      {!loading && error && <LoadError message={error} onRetry={refresh} />}
      {ready && notifications.length === 0 && <EmptyState icon={Bell} title="Keine Benachrichtigungen" text={EMPTY_TEXT} />}
      {ready && notifications.length > 0 && (
        <NotificationsCard
          notifications={notifications}
          unreadCount={unreadCount}
          filter={filter}
          onFilterChange={setFilter}
          onOpen={openNotification}
        />
      )}

      {editingTask && (
        <TaskFormDialog
          task={editingTask}
          modules={modules}
          modulesLoading={modulesLoading}
          onSubmit={(payload) => updateTask(editingTask.id, payload)}
          onClose={() => setEditingTask(null)}
        />
      )}
    </>
  )
}
