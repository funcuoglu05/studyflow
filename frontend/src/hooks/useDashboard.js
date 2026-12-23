import { useCallback, useRef, useState } from 'react'
import { getDashboard } from '../api/dashboardService'
import { listModules } from '../api/modulesService'
import * as tasksService from '../api/tasksService'
import { useLoadedList } from './useLoadedList'

const REFRESH_ERROR = 'Die Übersicht konnte nicht aktualisiert werden. Bitte lade die Seite neu.'

async function loadDashboardData() {
  const [dashboard, modules] = await Promise.all([getDashboard(), listModules()])
  return { dashboard, modules }
}

/**
 * Dashboard und Module des angemeldeten Nutzers. Nach jeder Änderung an einer Aufgabe werden
 * beide still neu geladen (ohne Ladezustand), damit Kacheln, Listen und Zähler zusammenpassen.
 */
export function useDashboard() {
  const { items: data, setItems: setData, loading, error, reload } = useLoadedList(loadDashboardData)
  const [refreshError, setRefreshError] = useState(null)
  const latestRefresh = useRef(0)

  const refresh = useCallback(async () => {
    const refreshId = ++latestRefresh.current
    try {
      const fresh = await loadDashboardData()
      if (refreshId !== latestRefresh.current) return // eine neuere Aktualisierung läuft schon
      setData(fresh)
      setRefreshError(null)
    } catch {
      if (refreshId === latestRefresh.current) setRefreshError(REFRESH_ERROR)
    }
  }, [setData])

  const withRefresh = useCallback(
    (action) =>
      async (...args) => {
        const result = await action(...args)
        await refresh()
        return result
      },
    [refresh],
  )

  return {
    dashboard: data.dashboard,
    modules: data.modules ?? [],
    loading,
    error,
    refreshError,
    reload,
    createTask: withRefresh(tasksService.createTask),
    updateTask: withRefresh(tasksService.updateTask),
    // Ohne Aktualisierung: Beim Abhaken tauscht useUndoableCompletion die Daten erst nach der Animation aus.
    saveTaskStatus: tasksService.changeTaskStatus,
    refresh,
    // Ebenso ohne Aktualisierung: Nach dem Löschen läuft erst die Animation (useUndoableCompletion.removeDeleted).
    deleteTask: tasksService.deleteTask,
  }
}
