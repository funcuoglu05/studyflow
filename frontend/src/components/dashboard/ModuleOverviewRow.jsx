import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { moduleTasksPath } from '../../routes/paths'
import ModuleIcon from '../modules/ModuleIcon'
import OpenTasksBadge from '../modules/OpenTasksBadge'

/** Ein Modul mit Icon und "x offen"; die ganze Zeile öffnet die Aufgaben des Moduls. */
export default function ModuleOverviewRow({ module }) {
  return (
    <li className="border-b border-border-soft last:border-b-0">
      <Link
        to={moduleTasksPath(module.id)}
        aria-label={`${module.name}: ${module.openTaskCount} offen – Aufgaben anzeigen`}
        className="flex items-center gap-3 rounded-xl px-1 py-1.5 transition lg:py-0.75 hover:bg-accent/8 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-link/30"
      >
        <ModuleIcon module={module} size="small" />
        <span className="min-w-0 flex-1 text-sm font-bold leading-tight text-ink wrap-break-word md:text-[17px] md:leading-tight">{module.name}</span>
        <OpenTasksBadge count={module.openTaskCount} size="small" />
        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-ink-muted" strokeWidth={2} />
      </Link>
    </li>
  )
}
