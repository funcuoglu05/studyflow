import { DONE_STATUS, sortTasks, STATUS_OPTIONS } from './taskDisplay'

/**
 * Aufgaben mit noch nicht gespeichertem Status (`pending`: { [taskId]: status }).
 * Erledigte haben keine Dringlichkeit; die übrigen behalten ihre bis zur Antwort des Servers.
 */
export function withPendingStatus(tasks, pending) {
  return tasks.map((task) => {
    const status = pending[task.id]
    if (!status || status === task.status) return task
    return { ...task, status, urgency: status === DONE_STATUS ? null : task.urgency }
  })
}

/** Spalten To Do, In Progress, Done mit ihren Aufgaben, je Spalte wie auf "Alle Aufgaben" sortiert. */
export function groupTasksByStatus(tasks) {
  const sorted = sortTasks(tasks)
  return STATUS_OPTIONS.map((option) => ({ ...option, tasks: sorted.filter((task) => task.status === option.value) }))
}
