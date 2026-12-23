import { useCallback, useMemo, useRef, useState } from 'react'
import { groupTasksByStatus, withPendingStatus } from '../utils/kanban'
import { useTasks } from './useTasks'

/**
 * Aufgaben des Kanban-Boards (alle oder mit `moduleId` nur die eines Moduls), nach Status gruppiert.
 *
 * `moveTask` verschiebt eine Karte sofort und speichert im Hintergrund; danach gelten Status und
 * Dringlichkeit aus der Server-Antwort. Schlägt das Speichern fehl, springt die Karte zurück und
 * `moveError` enthält die Meldung. Änderungen derselben Aufgabe laufen nacheinander, damit eine
 * spätere nicht von einer früheren (langsameren) Antwort überschrieben wird.
 */
export function useKanbanBoard(moduleId) {
  const { tasks, loading, error, reload, createTask, updateTask, changeTaskStatus } = useTasks(moduleId)
  // Noch nicht gespeicherte Status je Aufgabe: { [taskId]: status }
  const [pendingStatus, setPendingStatus] = useState({})
  const [moveError, setMoveError] = useState(null)
  const queues = useRef(new Map())
  const latestMove = useRef(new Map())

  const shownTasks = useMemo(() => withPendingStatus(tasks, pendingStatus), [tasks, pendingStatus])
  const columns = useMemo(() => groupTasksByStatus(shownTasks), [shownTasks])

  const settle = useCallback((taskId, move) => {
    if (latestMove.current.get(taskId) !== move) return false
    latestMove.current.delete(taskId)
    queues.current.delete(taskId)
    setPendingStatus((previous) => {
      const next = { ...previous }
      delete next[taskId]
      return next
    })
    return true
  }, [])

  /** `task` wie angezeigt; gleicher Status ändert nichts. Gibt zurück, ob verschoben wurde. */
  const moveTask = useCallback((task, status) => {
    if (task.status === status) return false

    const move = Symbol(status)
    latestMove.current.set(task.id, move)
    setMoveError(null)
    setPendingStatus((previous) => ({ ...previous, [task.id]: status }))

    // Nach der vorigen Änderung derselben Aufgabe senden, auch wenn diese fehlgeschlagen ist.
    const previousRequest = queues.current.get(task.id) ?? Promise.resolve()
    const request = previousRequest.catch(() => {}).then(() => changeTaskStatus(task.id, status))
    queues.current.set(task.id, request)
    request.then(
      () => settle(task.id, move),
      (saveError) => settle(task.id, move) && setMoveError(saveError.message),
    )
    return true
  }, [changeTaskStatus, settle])

  return { tasks: shownTasks, columns, loading, error, reload, createTask, updateTask, moveTask, moveError }
}
