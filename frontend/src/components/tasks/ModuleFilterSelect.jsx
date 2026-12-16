import { ChevronDown } from 'lucide-react'

export const ALL_MODULES_LABEL = 'Modul: alle'
const ALL_MODULES_VALUE = ''
// Gleiche Schrift wie die Eingabefelder der App (TextInput), auch in der geöffneten Liste.
const FIELD_TEXT = 'font-sans text-base font-normal text-ink'

/** Auswahlfeld "Modul: alle" oder ein eigenes Modul; `onChange` erhält die Modul-ID oder null. */
export default function ModuleFilterSelect({ modules, value, onChange }) {
  return (
    <div className="relative mt-4 w-1/2 lg:w-70">
      <select
        aria-label="Nach Modul filtern"
        value={value ?? ALL_MODULES_VALUE}
        onChange={(event) => onChange(event.target.value || null)}
        className={`h-12 w-full cursor-pointer appearance-none truncate rounded-full border border-border-soft bg-white pl-5 pr-11 shadow-panel transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-link/25 ${FIELD_TEXT}`}
      >
        <option value={ALL_MODULES_VALUE} className={FIELD_TEXT}>
          {ALL_MODULES_LABEL}
        </option>
        {modules.map(({ id, name }) => (
          <option key={id} value={id} className={FIELD_TEXT}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink"
        strokeWidth={1.75}
      />
    </div>
  )
}
