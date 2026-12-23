import { DASHBOARD_LIMITS, DEADLINE_TIME_ZONE, DONE_TASK_STATUS } from '../constants.js'
import { todayIn, weekDays } from '../utils/calendarDate.js'
import { listTasks } from './taskService.js'
import { sortByUrgency } from './urgencyService.js'

const { upcomingMaxDays, nextDeadlines: nextDeadlinesLimit } = DASHBOARD_LIMITS

const isOpen = ({ status }) => status !== DONE_TASK_STATUS
const isOverdue = ({ daysUntilDeadline }) => daysUntilDeadline < 0
const isUpcoming = ({ daysUntilDeadline }) => daysUntilDeadline >= 0 && daysUntilDeadline <= upcomingMaxDays
const isLater = ({ daysUntilDeadline }) => daysUntilDeadline > upcomingMaxDays

/** Montag bis Sonntag der aktuellen Woche (Europe/Berlin) mit der Anzahl offener Aufgaben je Tag. */
function weekOverview(openTasks) {
  return weekDays(todayIn(DEADLINE_TIME_ZONE)).map((date) => ({
    date,
    count: openTasks.filter((task) => task.deadline === date).length,
  }))
}

/**
 * Übersicht der eigenen Aufgaben. Die Tage bis zur Frist und die Dringlichkeit liefert taskService
 * (Kalendertage in Europe/Berlin); erledigte Aufgaben zählen nur in counts.done.
 */
export async function getDashboard(userId) {
  const tasks = await listTasks(userId)
  const openTasks = tasks.filter(isOpen)
  const overdue = openTasks.filter(isOverdue)
  const upcoming = openTasks.filter(isUpcoming)

  return {
    counts: {
      overdue: overdue.length,
      upcoming: upcoming.length,
      open: openTasks.length,
      done: tasks.length - openTasks.length,
    },
    overdue,
    upcoming,
    open: openTasks.filter(isLater),
    nextDeadlines: sortByUrgency(openTasks).slice(0, nextDeadlinesLimit),
    week: weekOverview(openTasks),
  }
}
