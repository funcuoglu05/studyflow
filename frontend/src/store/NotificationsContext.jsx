import { useNotificationsSource } from '../hooks/useNotificationsSource'
import { NotificationsContext } from './notificationsContextInstance'

/** Stellt Glocke und Benachrichtigungsseite dieselben Daten bereit (eine Abfrage für beide). */
export function NotificationsProvider({ children }) {
  return <NotificationsContext.Provider value={useNotificationsSource()}>{children}</NotificationsContext.Provider>
}
