import { Pencil, Trash2 } from 'lucide-react'
import { COMPLETION_PHASES } from '../../hooks/useUndoableCompletion'
import { formatCompactDeadline } from '../../utils/dashboardDisplay'
import { formatDeadline, isOverdue } from '../../utils/taskDisplay'
import UrgencyBadge from '../tasks/UrgencyBadge'
import { NO_MODULE_LABEL } from '../tasks/taskStyles'
import IconButton from '../ui/IconButton'
import CompleteCheckbox from './CompleteCheckbox'

const ACTION_BUTTON = { sizeClassName: 'size-8', iconClassName: 'size-5' }
// Smartphone: Kästchen | Titel/Modul | Frist über Dringlichkeit | Aktionen; ab 768 px eine Spalte je Angabe.
const ROW_GRID =
  'grid-cols-[auto_minmax(0,1fr)_auto_auto] md:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1fr)_12rem_6rem_auto]'

// Abhak-Animation (Dauer wie COMPLETION_TIMING): Durchstreichen 200 ms, Gleiten 250 ms, Zusammenklappen 260 ms.
// Die Linie ist ein Hintergrund, der von 0 auf 100 % wächst; box-decoration-clone streicht jede Zeile eines
// mehrzeiligen Titels durch.
const STRIKE_CLASSES =
  'bg-linear-to-r from-strike to-strike bg-no-repeat bg-[position:0_55%] box-decoration-clone transition-[background-size] duration-200 ease-[ease] motion-reduce:transition-none'
const PHASE_CLASSES = Object.freeze({
  collapse: 'grid-rows-[0fr] border-transparent',
  slide: 'translate-x-12 opacity-0',
})

function Deadline({ task }) {
  const overdue = isOverdue(task)
  const tone = overdue ? 'text-tone-red font-medium' : 'text-ink'
  return (
    <>
      <p className="hidden whitespace-nowrap text-sm md:block">
        <span className="text-ink-muted">Frist: </span>
        <span className={tone}>
          {formatDeadline(task.deadline)}
          {overdue && ' (überfällig)'}
        </span>
      </p>
      <p className={`text-xs md:hidden ${overdue ? 'text-tone-red' : 'text-ink-muted'}`}>
        <span className="sr-only">Frist </span>
        {formatCompactDeadline(task.deadline)}
        {overdue && <span className="sr-only"> (überfällig)</span>}
      </p>
    </>
  )
}

/**
 * Eine der nächsten Abgaben: erledigen, per Klick in die Zeile (Klickfläche des Titels) oder Stift bearbeiten, löschen.
 * `phase` (useUndoableCompletion): abgehakt -> gleitet nach rechts und blendet aus -> Höhe klappt auf 0.
 * `deleting`: dieselbe Animation nach dem Löschen, aber ohne Häkchen (die Aufgabe ist nicht erledigt).
 * Während der Animation ist die Zeile nicht bedienbar (inert).
 */
export default function NextDeadlineRow({ task, pending, phase, deleting = false, onComplete, onEdit, onDelete }) {
  const animating = Boolean(phase)
  const checked = animating && !deleting
  const leaving = phase === COMPLETION_PHASES.LEAVING || phase === COMPLETION_PHASES.COLLAPSING
  const collapsing = phase === COMPLETION_PHASES.COLLAPSING

  return (
    <li
      inert={animating}
      data-phase={phase ?? undefined}
      className={`grid border-b border-border-soft transition-[grid-template-rows,border-color] duration-[260ms] ease-[ease] last:border-b-0 motion-reduce:transition-none ${collapsing ? PHASE_CLASSES.collapse : 'grid-rows-[1fr]'}`}
    >
      {/* overflow-hidden nur während der Animation, sonst würden Fokusringe abgeschnitten */}
      <div className={`min-h-0 ${leaving ? 'overflow-hidden' : ''}`}>
        <div
          className={`relative -mx-2 grid items-center gap-x-1.5 rounded-xl px-2 py-2.5 hover:bg-accent/8 transition-[translate,opacity] duration-[250ms] ease-[ease] md:gap-x-2.5 md:py-1.5 lg:py-1.25 motion-reduce:transition-none ${ROW_GRID} ${leaving ? PHASE_CLASSES.slide : ''}`}
        >
          <CompleteCheckbox task={task} checked={checked} disabled={pending} onComplete={onComplete} />
          <div className="min-w-0 md:contents">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`„${task.title}“ bearbeiten`}
              className="block max-w-full cursor-pointer rounded text-left text-sm font-bold leading-tight text-ink md:text-[15px] md:leading-tight hyphens-auto wrap-break-word after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-link/40 md:justify-self-start"
            >
              <span className={`${STRIKE_CLASSES} ${animating ? 'bg-[length:100%_2px]' : 'bg-[length:0%_2px]'}`}>{task.title}</span>
            </button>
            <p className="text-xs leading-tight text-ink-muted hyphens-auto wrap-break-word md:text-[15px]">
              {task.module?.name ?? NO_MODULE_LABEL}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 md:contents">
            <Deadline task={task} />
            <UrgencyBadge urgency={task.urgency} compact className="md:justify-self-start" />
          </div>
          <div className="relative -mr-1 flex">
            <IconButton icon={Pencil} label={`Aufgabe „${task.title}“ bearbeiten`} onClick={() => onEdit(task)} {...ACTION_BUTTON} />
            <IconButton icon={Trash2} label={`Aufgabe „${task.title}“ löschen`} onClick={() => onDelete(task)} {...ACTION_BUTTON} />
          </div>
        </div>
      </div>
    </li>
  )
}
