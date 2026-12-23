import { Check } from 'lucide-react'
import { STATUS_OPTIONS } from '../../utils/taskDisplay'

/**
 * Geöffnete Auswahl der drei Status (role="menu"); `onSelect` erhält den gewählten Status.
 * Position und Größe über `className`/`style` vom Auslöser (StatusMenu, KanbanStatusMenu).
 */
export default function StatusMenuItems({ status, onSelect, className = '', style, menuRef }) {
  return (
    <ul
      ref={menuRef}
      role="menu"
      aria-label="Status"
      style={style}
      className={`z-40 w-44 rounded-2xl border border-border-soft bg-white p-1.5 shadow-card ${className}`}
    >
      {STATUS_OPTIONS.map(({ value, label }) => (
        <li key={value} role="none">
          <button
            type="button"
            role="menuitemradio"
            aria-checked={value === status}
            onClick={() => onSelect(value)}
            className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-medium text-ink hover:bg-icon-bg/60 focus-visible:bg-icon-bg/60 focus-visible:outline-none"
          >
            {label}
            {value === status && <Check aria-hidden="true" className="size-4 text-accent" strokeWidth={2.25} />}
          </button>
        </li>
      ))}
    </ul>
  )
}
