import { useContext } from 'react'
import { NotificationsContext } from '../store/notificationsContextInstance'

export function useNotifications() {
  const context = useContext(NotificationsContext)
  if (!context) throw new Error('useNotifications muss innerhalb von <NotificationsProvider> verwendet werden.')
  return context
}
