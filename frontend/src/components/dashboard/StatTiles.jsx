import { CalendarDays, CircleAlert, Layers } from 'lucide-react'
import { TASK_VIEWS, taskViewPath } from '../../routes/paths'
import StatTile from './StatTile'

// Jede Kachel führt zur passend gefilterten Aufgabenübersicht (gleiche Regeln wie GET /api/dashboard).
const TILES = Object.freeze([
  { key: 'overdue', view: TASK_VIEWS.OVERDUE, label: 'Überfällig', icon: CircleAlert, tone: 'red' },
  {
    key: 'upcoming',
    view: TASK_VIEWS.UPCOMING,
    label: 'Anstehend (7 Tage)',
    compactLabel: 'Anstehend',
    hint: '7 Tage',
    icon: CalendarDays,
    tone: 'purple',
  },
  { key: 'open', view: TASK_VIEWS.OPEN, label: 'Offen gesamt', icon: Layers, tone: 'teal' },
])

/** Drei Kacheln: überfällige, in 7 Tagen anstehende und alle offenen Aufgaben. */
export default function StatTiles({ counts }) {
  return (
    <div className="grid grid-cols-3 gap-2 md:gap-4 lg:gap-[17px]">
      {TILES.map(({ key, view, ...tile }) => (
        <StatTile key={key} {...tile} count={counts[key]} to={taskViewPath(view)} />
      ))}
    </div>
  )
}
