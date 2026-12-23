import { ChevronDown } from 'lucide-react'

const ALL_VALUE = ''
// Gleiche Schrift wie die Eingabefelder der App (TextInput), auch in der geöffneten Liste.
const FIELD_TEXT = 'font-sans text-base font-normal text-ink'

/**
 * Runde Filterauswahl der Aufgabenübersicht: erste Option `allLabel` (kein Filter), dann `options`.
 * `onChange` erhält den Wert der Option oder null; lange Texte werden mit … gekürzt.
 */
export default function FilterSelect({ label, allLabel, options, value, onChange }) {
  return (
    <div className="relative min-w-0 basis-1/2 lg:basis-70">
      <select
        aria-label={label}
        value={value ?? ALL_VALUE}
        onChange={(event) => onChange(event.target.value || null)}
        className={`h-12 w-full cursor-pointer appearance-none truncate rounded-full border border-border-soft bg-white pl-4 pr-10 shadow-panel md:pl-5 md:pr-11 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-link/25 ${FIELD_TEXT}`}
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
        className="pointer-events-none absolute right-3.5 top-1/2 size-5 md:right-4 -translate-y-1/2 text-ink"
        strokeWidth={1.75}
      />
    </div>
  )
}
