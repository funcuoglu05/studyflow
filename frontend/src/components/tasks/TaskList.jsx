import { useMediaQuery } from '../../hooks/useMediaQuery'
import { sortTasks } from '../../utils/taskDisplay'
import { PHONE_VIEWPORT_QUERY } from '../../utils/viewport'
import TaskCard from './TaskCard'
import TaskRow from './TaskRow'
import { TASK_GRID_COLUMNS, TASK_TABLE_SPACING } from './taskStyles'

const TRAILING_HEADERS = Object.freeze(['Frist', 'Status', 'Dringlichkeit'])

/**
 * Weiße Karte mit den Aufgaben: offene nach Frist, erledigte am Ende.
 * Ab 768 px als Tabelle mit Spaltenköpfen, auf dem Smartphone als kompakte Karten (wie im Prototyp).
 */
export default function TaskList({ tasks, onEdit, onDelete, onStatusChange }) {
  const compact = useMediaQuery(PHONE_VIEWPORT_QUERY)
  const Item = compact ? TaskCard : TaskRow

  return (
    <section aria-label="Aufgaben" className="mt-6 rounded-panel bg-white/85 p-3 shadow-card md:p-4 lg:p-6">
      {!compact && (
        <div aria-hidden="true" className={`grid pb-3 font-bold text-ink ${TASK_TABLE_SPACING} ${TASK_GRID_COLUMNS}`}>
          <span className="lg:hidden">Titel / Modul</span>
          <span className="hidden lg:block">Titel</span>
          <span className="hidden lg:block">Modul</span>
          {TRAILING_HEADERS.map((header) => (
            <span key={header}>{header}</span>
          ))}
        </div>
      )}
      <ul className="space-y-3">
        {sortTasks(tasks).map((task) => (
          <Item key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
        ))}
      </ul>
    </section>
  )
}
