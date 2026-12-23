import { isDone } from '../../utils/taskDisplay'
import UrgencyBadge from '../tasks/UrgencyBadge'

/** Dringlichkeit der Kanban-Karte; erledigte als graue Pill mit "–". */
export default function KanbanUrgencyPill({ task }) {
  return <UrgencyBadge urgency={task.urgency} size="kanban" className={isDone(task) ? 'bg-badge-idle-bg' : ''} />
}
