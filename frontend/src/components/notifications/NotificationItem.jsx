import { CalendarDays, ChevronRight, CircleAlert } from 'lucide-react'
import { DEADLINE_LABELS, describeNotification, formatNotificationMeta, NOTIFICATION_KINDS } from '../../utils/notificationDisplay'
import { NO_MODULE_LABEL, ROW_TITLE_BUTTON_CLASSES, TONE_CLASSES } from '../tasks/taskStyles'

const PILL_CLASSES =
  'inline-flex h-5 min-w-23 items-center justify-center whitespace-nowrap rounded-full px-3 text-[11px] font-bold md:h-6.5 md:min-w-33 md:text-[13px]'
// Ungelesen leicht lila, gelesen weiß; Hover wie TaskRow
const SURFACE_CLASSES = { unread: 'bg-accent/6 hover:bg-accent/12', read: 'bg-white hover:bg-accent/8' }

/**
 * Ein Hinweis: Symbol, Titel, "Modul · Abgabefrist: 10.01." und Satz; rechts Pill, Punkt (ungelesen) und "Ansehen".
 * Ein Klick irgendwo auf den Hinweis (Klickfläche des Titels) oder auf "Ansehen" öffnet ihn.
 * Auf dem Smartphone stehen Pill und "Ansehen" unten, der Punkt oben rechts, und statt "Abgabefrist:" steht "Frist:".
 */
export default function NotificationItem({ notification, onOpen }) {
  const { task, read, kind } = notification
  const { heading, text, pill, tone } = describeNotification(notification)
  const Icon = kind === NOTIFICATION_KINDS.OVERDUE ? CircleAlert : CalendarDays

  return (
    <li
      className={`relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 rounded-2xl border border-border-soft py-2.5 pl-3 pr-4 transition-colors md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-x-4 md:py-2.5 md:pl-2.5 ${SURFACE_CLASSES[read ? 'read' : 'unread']}`}
    >
      <span className={`flex size-7 items-center justify-center rounded-full md:size-11 ${TONE_CLASSES[tone]}`}>
        <Icon aria-hidden="true" className="size-4 md:size-6" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 pr-3 md:pr-0">
        <h3 className="text-[15px]/5 font-bold text-ink md:text-[19px]/6">
          <button type="button" onClick={() => onOpen(notification)} className={ROW_TITLE_BUTTON_CLASSES}>
            {heading}
          </button>
        </h3>
        <p className="mt-0.5 text-[11px]/4 text-ink-muted md:text-[13px]/5">
          <span className="md:hidden">{formatNotificationMeta(task, NO_MODULE_LABEL, DEADLINE_LABELS.short)}</span>
          <span className="hidden md:inline">{formatNotificationMeta(task, NO_MODULE_LABEL, DEADLINE_LABELS.long)}</span>
        </p>
        <p className="mt-0.5 text-xs/4 text-ink-muted md:text-[13px]/5">{text}</p>
      </div>
      <div className="col-span-2 mt-3 flex items-center justify-between md:col-span-1 md:mt-0 md:gap-6">
        <span className={`${PILL_CLASSES} ${TONE_CLASSES[tone]}`}>{pill}</span>
        <span className={`absolute right-3 top-3 size-2 rounded-full bg-accent md:static ${read ? 'invisible' : ''}`}>
          <span className="sr-only">{read ? '' : 'Ungelesen'}</span>
        </span>
        <button
          type="button"
          onClick={() => onOpen(notification)}
          aria-label={`„${task.title}“ ansehen`}
          className="relative z-1 -mx-1.5 inline-flex items-center gap-1 rounded-lg px-1.5 text-[13px] font-bold text-accent hover:bg-icon-bg/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40 md:text-[15px]"
        >
          Ansehen
          <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2.25} />
        </button>
      </div>
    </li>
  )
}
