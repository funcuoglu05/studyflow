import { Bell } from 'lucide-react'
import { useMatch } from 'react-router-dom'
import { useNotifications } from '../../hooks/useNotifications'
import { PATHS } from '../../routes/paths'
import { bellLabel } from '../../utils/notificationDisplay'
import IconButton from '../ui/IconButton'

/** Glocke der Kopfleiste: führt zu den Benachrichtigungen; roter Punkt bei Ungelesenem (nicht nach Ladefehler). */
export default function NotificationBell() {
  const { unreadCount, error } = useNotifications()
  const active = Boolean(useMatch(PATHS.NOTIFICATIONS))
  const count = error ? 0 : unreadCount

  return (
    <span className="relative">
      <IconButton
        icon={Bell}
        to={PATHS.NOTIFICATIONS}
        label={bellLabel(count)}
        aria-current={active ? 'page' : undefined}
        className={active ? 'md:bg-icon-bg/60' : ''}
      />
      {count > 0 && (
        <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2 size-2.5 rounded-full bg-error ring-2 ring-white" />
      )}
    </span>
  )
}
