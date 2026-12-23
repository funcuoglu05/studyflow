import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { moduleTasksPath } from '../../routes/paths'
import { formatModuleMeta } from '../../utils/moduleDisplay'
import { SOLID_CARD_HOVER } from '../ui/cardStyles'
import IconButton from '../ui/IconButton'
import ModuleIcon from './ModuleIcon'
import OpenTasksBadge from './OpenTasksBadge'

// Lange Namen kleiner setzen, damit sie wie im Entwurf in die Karte passen.
const LONG_NAME_LENGTH = 20

/**
 * Die ganze Karte (auch die Pill "x offen") öffnet die Aufgaben des Moduls: Der Link im Namen
 * spannt sich über die Karte. Stift und Mülleimer liegen darüber und navigieren nicht.
 */
export default function ModuleCard({ module, onEdit, onDelete }) {
  const meta = formatModuleMeta(module)
  const nameSize = module.name.length > LONG_NAME_LENGTH ? 'text-sm md:text-lg' : 'text-lg md:text-[1.625rem]'

  return (
    <article className={`relative flex flex-col rounded-panel border border-border-soft/80 bg-white/80 p-3 shadow-panel transition md:p-6 ${SOLID_CARD_HOVER}`}>
      <div className="flex flex-1 items-start gap-3 md:gap-4">
        <ModuleIcon module={module} />
        <div className="min-w-0 md:pt-1">
          <h2 className={`font-bold leading-tight text-ink wrap-break-word ${nameSize}`}>
            <Link
              to={moduleTasksPath(module.id)}
              aria-label={`Aufgaben von ${module.name} anzeigen`}
              className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-link/30"
            >
              {module.name}
            </Link>
          </h2>
          {meta && <p className="mt-0.5 text-[13px] font-bold text-ink-muted md:mt-2 md:text-xl">{meta}</p>}
          {module.lecturer && <p className="mt-0.5 text-[13px] text-ink-muted wrap-break-word md:mt-1 md:text-xl">{module.lecturer}</p>}
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-border-soft pt-1.5 md:mt-5 md:pt-4">
        <OpenTasksBadge count={module.openTaskCount} />
        <div className="relative flex gap-2">
          <IconButton icon={Pencil} sizeClassName="size-9 md:size-11" iconClassName="size-5 md:size-7" label={`Modul „${module.name}“ bearbeiten`} onClick={() => onEdit(module)} />
          <IconButton icon={Trash2} sizeClassName="size-9 md:size-11" iconClassName="size-5 md:size-7" label={`Modul „${module.name}“ löschen`} onClick={() => onDelete(module)} />
        </div>
      </div>
    </article>
  )
}
