import { useCallback, useState } from 'react'

const MARK_ONE_ERROR = 'Die Benachrichtigung konnte nicht als gelesen markiert werden. Bitte versuche es erneut.'
const MARK_ALL_ERROR = 'Die Benachrichtigungen konnten nicht als gelesen markiert werden. Bitte versuche es erneut.'

/** Als gelesen markieren (einzeln beim Öffnen oder alle); bei einem Fehler eine Meldung, der Hinweis bleibt ungelesen. */
export function useNotificationActions(markRead) {
  const [markError, setMarkError] = useState(null)
  const [markingAll, setMarkingAll] = useState(false)

  const mark = useCallback(
    async (taskIds, errorMessage) => {
      setMarkError(null)
      try {
        await markRead(taskIds)
      } catch {
        setMarkError(errorMessage)
      }
    },
    [markRead],
  )

  const markOneRead = useCallback(
    (notification) => !notification.read && mark([notification.id], MARK_ONE_ERROR),
    [mark],
  )

  const markAllRead = useCallback(async () => {
    setMarkingAll(true)
    await mark(undefined, MARK_ALL_ERROR)
    setMarkingAll(false)
  }, [mark])

  return { markError, markingAll, markOneRead, markAllRead }
}
