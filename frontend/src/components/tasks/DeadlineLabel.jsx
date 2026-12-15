import { formatDaysUntil, formatDeadline, isDone, isOverdue } from '../../utils/taskDisplay'
import { TONE_CLASSES } from './taskStyles'

/** "Sa, 19.12. (in 4 Tagen)"; überfällig als rote Pill, erledigte nur mit Datum. */
export default function DeadlineLabel({ task }) {
  const date = formatDeadline(task.deadline)
  if (isDone(task)) return <span className="whitespace-nowrap text-ink-muted">{date}</span>

  const text = `${date} (${formatDaysUntil(task.daysUntilDeadline)})`
  if (isOverdue(task)) {
    return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-sm font-bold ${TONE_CLASSES.red}`}>{text}</span>
  }
  // Zwischen 768 und 1023 px etwas kleiner, damit die Frist in ihre Spalte passt
  return <span className="whitespace-nowrap text-sm font-medium text-ink lg:text-base">{text}</span>
}
