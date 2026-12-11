import { Pencil, Trash2 } from 'lucide-react'
import { formatModuleMeta } from '../../utils/moduleDisplay'
import IconButton from '../ui/IconButton'
import ModuleIcon from './ModuleIcon'
import OpenTasksBadge from './OpenTasksBadge'

// Lange Namen kleiner setzen, damit sie wie im Entwurf in die Karte passen.
const LONG_NAME_LENGTH = 20

export default function ModuleCard({ module, onEdit, onDelete }) {
  const meta = formatModuleMeta(module)
  const nameSize = module.name.length > LONG_NAME_LENGTH ? 'text-lg' : 'text-[1.375rem] md:text-[1.625rem]'

  return (
    <article className="flex flex-col rounded-panel border border-border-soft/80 bg-white/80 p-4 shadow-panel md:p-6">
      <div className="flex flex-1 items-start gap-3 md:gap-4">
        <ModuleIcon module={module} />
        <div className="min-w-0 pt-1">
          <h2 className={`font-bold leading-tight text-ink wrap-break-word ${nameSize}`}>{module.name}</h2>
          {meta && <p className="mt-1 text-base font-bold text-ink-muted md:mt-2 md:text-xl">{meta}</p>}
          {module.lecturer && <p className="mt-1 text-base text-ink-muted wrap-break-word md:text-xl">{module.lecturer}</p>}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border-soft pt-3 md:mt-5 md:pt-4">
        <OpenTasksBadge count={module.openTaskCount} />
        <div className="flex gap-2">
          <IconButton icon={Pencil} iconClassName="size-7" label={`Modul „${module.name}“ bearbeiten`} onClick={() => onEdit(module)} />
          <IconButton icon={Trash2} iconClassName="size-7" label={`Modul „${module.name}“ löschen`} onClick={() => onDelete(module)} />
        </div>
      </div>
    </article>
  )
}
