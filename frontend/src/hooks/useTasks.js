import { useCallback } from 'react'
import * as tasksService from '../api/tasksService'
import { replaceById, useLoadedList } from './useLoadedList'

/** Aufgaben des angemeldeten Nutzers: Laden, Anlegen, Ändern, Status wechseln und Löschen. */
export function useTasks() {
  const { items: tasks, setItems: setTasks, loading, error, reload } = useLoadedList(tasksService.listTasks)

  const createTask = useCallback(async (payload) => {
    const created = await tasksService.createTask(payload)
    setTasks((previous) => [...previous, created])
  }, [setTasks])

  const updateTask = useCallback(async (id, payload) => {
    const updated = await tasksService.updateTask(id, payload)
    setTasks((previous) => replaceById(previous, updated))
  }, [setTasks])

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
