import { List } from 'lucide-react'
import DashboardCard from './DashboardCard'
import NextDeadlineRow from './NextDeadlineRow'
import NextDeadlinesEmpty from './NextDeadlinesEmpty'

/** Höchstens 5 offene Aufgaben nach Dringlichkeit (Reihenfolge und Anzahl liefert das Backend). */
export default function NextDeadlinesCard({ tasks, hasAnyTask, pendingTaskId, completionAnimation, headingRef, className = '', ...rowHandlers }) {
  return (
    <DashboardCard title="Nächste Abgaben" subtitle="(nach Dringlichkeit)" icon={List} headingRef={headingRef} className={className}>
      {tasks.length === 0 ? (
        <NextDeadlinesEmpty hasAnyTask={hasAnyTask} />
      ) : (
        <ul className="mt-1 md:mt-2">
          {tasks.map((task) => {
            const animation = completionAnimation?.taskId === task.id ? completionAnimation : null
            return (
              <NextDeadlineRow
                key={task.id}
                task={task}
                pending={pendingTaskId === task.id}
                phase={animation?.phase ?? null}
                deleting={Boolean(animation?.deleting)}
                {...rowHandlers}
              />
            )
          })}
        </ul>
      )}
    </DashboardCard>
  )
}
