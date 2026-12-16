import { ChevronDown } from 'lucide-react'
import FormField from './FormField'

/** Auswahlliste im Dialog-Stil; `placeholder` ist die leere erste Option. */
export default function SelectInput({ label, required, error, placeholder, options, ...selectProps }) {
  return (
    <FormField label={label} required={required} error={error}>
      {(fieldProps) => (
        <div className="relative">
          <select
            {...fieldProps}
            {...selectProps}
            className={`h-12 w-full appearance-none rounded-xl border bg-white pl-4 pr-11 text-ink transition focus:outline-none focus:ring-4 focus:ring-link/25 disabled:cursor-not-allowed disabled:opacity-70 ${error ? 'border-error' : 'border-border-soft'}`}
          >
            <option value="">{placeholder}</option>
            {options.map(({ value, label: optionLabel }) => (
              <option key={value} value={value}>
                {optionLabel}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink"
            strokeWidth={1.75}
          />
        </div>
      )}
    </FormField>
  )
}
