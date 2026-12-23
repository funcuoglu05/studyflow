import { ChevronDown } from 'lucide-react'

const ALL_VALUE = ''
// Gleiche Schrift wie die Eingabefelder der App (TextInput), auch in der geöffneten Liste.
const FIELD_TEXT = 'font-sans text-base font-normal text-ink'

// `compact`: auf dem Smartphone kleineres Feld (Kanban-Board), ab 768 px wie das normale
const SIZES = Object.freeze({
  regular: { field: 'h-12 pl-4 pr-10 md:pl-5 md:pr-11', icon: 'right-3.5 size-5 md:right-4' },
  compact: { field: 'h-9 pl-3.5 pr-8 max-md:text-sm md:h-12 md:pl-5 md:pr-11', icon: 'right-2.5 size-4 md:right-4 md:size-5' },
})

/**
 * Runde Filterauswahl der Aufgabenübersicht: erste Option `allLabel` (kein Filter), dann `options`.
 * `onChange` erhält den Wert der Option oder null; lange Texte werden mit … gekürzt.
 */
export default function FilterSelect({ label, allLabel, options, value, onChange, compact = false }) {
  const sizes = compact ? SIZES.compact : SIZES.regular

  return (
    <div className="relative min-w-0 basis-1/2 lg:basis-70">
      <select
        aria-label={label}
        value={value ?? ALL_VALUE}
        onChange={(event) => onChange(event.target.value || null)}
        className={`w-full cursor-pointer appearance-none truncate rounded-full border border-border-soft bg-white shadow-panel transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-link/25 ${FIELD_TEXT} ${sizes.field}`}
      >
        <option value={ALL_VALUE} className={FIELD_TEXT}>
          {allLabel}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className={FIELD_TEXT}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink ${sizes.icon}`}
        strokeWidth={1.75}
      />
    </div>
  )
}
