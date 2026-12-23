import { describeDeadline, formatShortDate, isOverdue } from '../../utils/taskDisplay'
import ModuleIcon from '../modules/ModuleIcon'
import { NO_MODULE_LABEL } from '../tasks/taskStyles'

/**
 * Inhalt einer Kanban-Karte: links das Modul-Symbol (nur Bild), daneben Titel (`title`), Modul und Frist,
 * unten rechts die Dringlichkeit (`pill`). Frist grau wie der Modulname; überfällige offene Aufgaben mit rotem Datum.
 * Von KanbanCard (bedienbar) und der Karte unter dem Finger bzw. Mauszeiger beim Ziehen genutzt.
 */
export default function KanbanCardView({ task, module, title, pill }) {
  return (
    <>
      <div className="shrink-0 lg:pt-0.5">
        <ModuleIcon module={module} size="kanban" />
      </div>
      <div className="min-w-0 flex-1">
        {title}
        <p className="text-xs/[15px] text-ink-muted wrap-break-word lg:text-[17px]/[22px]">{task.module?.name ?? NO_MODULE_LABEL}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 lg:mt-1">
          <p className="text-xs/[21px] text-ink-muted lg:text-base/7.5">
            <span aria-hidden="true">
              Frist: <span className={isOverdue(task) ? 'text-tone-red' : ''}>{formatShortDate(task.deadline)}</span>
            </span>
            {/* z. B. "Frist Samstag, 30. Januar, überfällig" */}
            <span className="sr-only">{describeDeadline(task)}</span>
          </p>
          {pill}
        </div>
      </div>
    </>
  )
}
