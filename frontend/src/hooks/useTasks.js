import { useCallback } from 'react'
import * as tasksService from '../api/tasksService'
import { replaceById, useLoadedList } from './useLoadedList'

/**
 * Aufgaben des angemeldeten Nutzers – alle oder mit `moduleId` nur die eines Moduls:
 * Laden, Anlegen, Ändern, Status wechseln und Löschen.
 */
export function useTasks(moduleId) {
  const load = useCallback(
    () => (moduleId ? tasksService.listModuleTasks(moduleId) : tasksService.listTasks()),
    [moduleId],
  )
  const { items: tasks, setItems: setTasks, loading, error, reload } = useLoadedList(load)
  // In der Modulansicht verschwinden Aufgaben, die einem anderen Modul zugeordnet werden.
  const isShown = useCallback((task) => !moduleId || task.moduleId === moduleId, [moduleId])

  const createTask = useCallback(async (payload) => {
    const created = await tasksService.createTask(payload)
    if (isShown(created)) setTasks((previous) => [...previous, created])
  }, [setTasks, isShown])

  const updateTask = useCallback(async (id, payload) => {
    const updated = await tasksService.updateTask(id, payload)
    setTasks((previous) =>
      isShown(updated) ? replaceById(previous, updated) : previous.filter((task) => task.id !== id),
    )
  }, [setTasks, isShown])

  const changeTaskStatus = useCallback(async (id, status) => {
    const updated = await tasksService.changeTaskStatus(id, status)
    setTasks((previous) => replaceById(previous, updated))
  }, [setTasks])

  const deleteTask = useCallback(async (id) => {
    await tasksService.deleteTask(id)
    setTasks((previous) => previous.filter((task) => task.id !== id))
  }, [setTasks])

  return { tasks, loading, error, reload, createTask, updateTask, changeTaskStatus, deleteTask }
}
