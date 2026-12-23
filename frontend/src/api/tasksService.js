import { request } from './client'
import { withTasksChanged } from './taskChanges'

const TASKS_PATH = '/tasks'
const taskPath = (id) => `${TASKS_PATH}/${encodeURIComponent(id)}`

export async function listTasks() {
  const data = await request(TASKS_PATH)
  return data.tasks
}

export async function listModuleTasks(moduleId) {
  const data = await request(`/modules/${encodeURIComponent(moduleId)}/tasks`)
  return data.tasks
}

export async function createTask(payload) {
  const data = await withTasksChanged(() => request(TASKS_PATH, { method: 'POST', body: payload }))
  return data.task
}

export async function updateTask(id, payload) {
  const data = await withTasksChanged(() => request(taskPath(id), { method: 'PUT', body: payload }))
  return data.task
}

export async function changeTaskStatus(id, status) {
  const data = await withTasksChanged(() => request(`${taskPath(id)}/status`, { method: 'PATCH', body: { status } }))
  return data.task
}

export function deleteTask(id) {
  return withTasksChanged(() => request(taskPath(id), { method: 'DELETE' }))
}
