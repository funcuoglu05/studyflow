import { CheckCheck } from 'lucide-react'
import { filterNotifications } from '../../utils/notificationDisplay'
import DashboardCard from '../dashboard/DashboardCard'
import EmptyState from '../ui/EmptyState'
import NotificationFilter from './NotificationFilter'
import NotificationItem from './NotificationItem'

/** Helle Karte "Alle Benachrichtigungen" mit Anzahl ungelesen, Umschalter und Liste. */
export default function NotificationsCard({ notifications, unreadCount, filter, onFilterChange, onOpen }) {
  const shown = filterNotifications(notifications, filter)
  return (
    <DashboardCard
      title="Alle Benachrichtigungen"
      aside={<p className="text-[13px] font-bold text-accent md:text-[15px]">{unreadCount} ungelesen</p>}
      className="mt-4 md:mt-8"
      paddingClassName="p-3 md:px-6 md:py-5"
    >
      <NotificationFilter value={filter} total={notifications.length} unread={unreadCount} onChange={onFilterChange} />
      <hr className="my-3 border-border-soft/70 md:my-4" />
      {shown.length === 0 ? (
        <EmptyState icon={CheckCheck} title="Alles gelesen" text="Du hast alle Benachrichtigungen gelesen." headingLevel="h3" embedded />
      ) : (
        <ul className="space-y-2">
          {shown.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </DashboardCard>
  )
}
