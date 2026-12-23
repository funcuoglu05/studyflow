import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import * as notificationsService from '../api/notificationsService'
import { onTasksChanged } from '../api/taskChanges'

const EMPTY = Object.freeze({ notifications: [], unreadCount: 0 })

/** Lädt neu, wenn das Browserfenster wieder aktiv oder der Tab wieder sichtbar wird. */
function useWhenWindowActive(callback) {
  useEffect(() => {
    const handleVisibility = () => document.visibilityState === 'visible' && callback()
    window.addEventListener('focus', callback)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('focus', callback)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [callback])
}

/**
 * Einzige Quelle der Benachrichtigungen für Glocke und Seite (NotificationsProvider).
 * Lädt beim Start, bei jedem Seitenwechsel, wenn das Fenster wieder aktiv wird und nach jeder
 * Änderung an Aufgaben. Gleichzeitige Anlässe teilen sich eine Abfrage; nur die neueste Antwort zählt.
 */
export function useNotificationsSource() {
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const latestRequest = useRef(0)
  const running = useRef(null)
  const loadAgain = useRef(false)
  const { pathname } = useLocation()

  const apply = useCallback((requestId, fresh) => {
    if (requestId !== latestRequest.current) return // eine neuere Anfrage läuft schon
    setData(fresh)
    setError(null)
    setLoading(false)
  }, [])

  const load = useCallback(async () => {
    const requestId = ++latestRequest.current
    try {
      apply(requestId, await notificationsService.getNotifications())
    } catch (loadError) {
      if (requestId !== latestRequest.current) return
      setError(loadError.message)
      setLoading(false)
    }
  }, [apply])

  // Läuft schon eine Abfrage, folgt genau eine weitere: Die laufende kennt die neue Änderung evtl. noch nicht.
  const refresh = useCallback(() => {
    if (running.current) {
      loadAgain.current = true
      return running.current
    }
    running.current = (async () => {
      do {
        loadAgain.current = false
        await load()
      } while (loadAgain.current)
      running.current = null
    })()
    return running.current
  }, [load])

  // Seitenwechsel und Fensterwechsel: Eine laufende Abfrage genügt.
  const sync = useCallback(() => running.current ?? refresh(), [refresh])

  useEffect(() => {
    sync()
  }, [pathname, sync])
  useWhenWindowActive(sync)
  useEffect(() => onTasksChanged(refresh), [refresh])

  /** Fehler gehen an den Aufrufer; der Hinweis bleibt dann ungelesen. */
  const markRead = useCallback(
    async (taskIds) => {
      const requestId = ++latestRequest.current
      apply(requestId, await notificationsService.markNotificationsRead(taskIds))
    },
    [apply],
  )

  return useMemo(
    () => ({ ...data, loading, error, refresh, markRead }),
    [data, loading, error, refresh, markRead],
  )
}
