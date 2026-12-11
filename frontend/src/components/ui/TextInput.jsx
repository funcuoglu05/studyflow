import { useId } from 'react'

// pill: Label nur für Screenreader, Platzhalter = Label (Auth-Formulare).
// boxed: sichtbares Label über dem Feld (Dialoge).
const VARIANTS = {
  pill: {
    label: 'sr-only',
    field: 'rounded-full bg-white/70 px-5',
    error: 'px-5',
  },
  boxed: {
    label: 'mb-1.5 block font-bold text-ink',
    field: 'rounded-xl bg-white px-4',
    error: 'px-1',
  },
}

export default function TextInput({
  label,
  icon: Icon,
  error,
  endAdornment,
  id,
  variant = 'pill',
  required,
  ...inputProps
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const styles = VARIANTS[variant]

  const borderClass = error ? 'border-error' : 'border-border-soft'

  return (
    <div>
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <div
        className={`flex h-12 items-center gap-3 border transition focus-within:ring-4 focus-within:ring-link/25 ${styles.field} ${borderClass}`}
      >
        {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-ink" strokeWidth={1.75} />}
        <input
          id={inputId}
          placeholder={label}
          aria-required={required || undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-soft/80 focus:outline-none"
          {...inputProps}
        />
        {endAdornment}
      </div>
      {error && (
        <p id={errorId} className={`mt-1 text-sm text-error ${styles.error}`}>
          {error}
        </p>
      )}
    </div>
  )
}
