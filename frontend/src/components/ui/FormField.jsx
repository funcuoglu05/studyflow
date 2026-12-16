import { useId } from 'react'

/**
 * Sichtbares Label über dem Feld und Fehlermeldung darunter (wie TextInput im Stil "boxed").
 * `children` erhält die Attribute für das eigentliche Eingabeelement.
 */
export default function FormField({ label, required, error, children }) {
  const inputId = useId()
  const errorId = `${inputId}-error`

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block font-bold text-ink">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children({
        id: inputId,
        'aria-required': required || undefined,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="mt-1 px-1 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
