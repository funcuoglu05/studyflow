import NotificationsOverview from '../components/notifications/NotificationsOverview'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export const NOTIFICATIONS_TITLE = 'Benachrichtigungen – StudyFlow'

export default function NotificationsPage() {
  useDocumentTitle(NOTIFICATIONS_TITLE)
  return <NotificationsOverview />
}
