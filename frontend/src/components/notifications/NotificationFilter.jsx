import { NOTIFICATION_FILTERS } from '../../utils/notificationDisplay'

const BUTTON_CLASSES =
  'h-8 flex-1 whitespace-nowrap rounded-full px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40 md:h-9 md:flex-none md:px-7 md:text-[15px]'
const ACTIVE_CLASSES = 'bg-linear-to-r from-brand-purple via-brand-blue to-brand-teal text-white shadow-md'
const INACTIVE_CLASSES = 'text-accent hover:bg-white/70'

/** Umschalter "Alle (4)" / "Ungelesen (3)"; der aktive mit Farbverlauf. */
export default function NotificationFilter({ value, total, unread, onChange }) {
  const options = [
    { value: NOTIFICATION_FILTERS.ALL, label: `Alle (${total})` },
    { value: NOTIFICATION_FILTERS.UNREAD, label: `Ungelesen (${unread})` },
  ]
  return (
    <div role="group" aria-label="Benachrichtigungen filtern" className="mt-3 flex rounded-full border border-border-soft bg-tone-purple-bg p-0.5 md:inline-flex">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`${BUTTON_CLASSES} ${active ? ACTIVE_CLASSES : INACTIVE_CLASSES}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
