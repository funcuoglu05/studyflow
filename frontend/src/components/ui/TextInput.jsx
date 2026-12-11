import { useId } from 'react'

export default function TextInput({ label, icon: Icon, error, endAdornment, id, ...inputProps }) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  const borderClass = error ? 'border-error' : 'border-border-soft'

  return (
    <div>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-3 rounded-full border bg-white/70 px-5 transition focus-within:ring-4 focus-within:ring-link/25 ${borderClass}`}
      >
        {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-ink" strokeWidth={1.75} />}
        <input
          id={inputId}
          placeholder={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-soft/80 focus:outline-none"
          {...inputProps}
        />
        {endAdornment}
      </div>
      {error && (
        <p id={errorId} className="mt-1 px-5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
