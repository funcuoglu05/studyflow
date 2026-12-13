import { useState } from 'react'

const VALIDATION_ERROR = 'VALIDATION_ERROR'

/** Bildet einen API-Fehler auf Feldfehler (Validierung, bekannte Codes) oder eine Formularmeldung ab. */
function toFormErrors(error, fieldErrorCodes) {
  if (error.code === VALIDATION_ERROR && error.fields) {
    return { fieldErrors: error.fields, formError: null }
  }
  const field = fieldErrorCodes[error.code]
  if (field) return { fieldErrors: { [field]: error.message }, formError: null }
  return { fieldErrors: {}, formError: error.message }
}

/**
 * Allgemeine Formularlogik: Werte, Clientprüfung, Ladezustand und Abbildung der API-Fehler.
 * `fieldErrorCodes` ordnet Fehlercodes einem Feld zu, z. B. { EMAIL_TAKEN: 'email' }.
 */
export function useForm({ initialValues, validate, submit, onSuccess, fieldErrorCodes = {} }) {
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setFieldErrors((previous) => {
      if (!(name in previous)) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError(null)

    const clientErrors = validate(values)
    setFieldErrors(clientErrors)
    if (Object.keys(clientErrors).length > 0) return

    setSubmitting(true)
    try {
      await submit(values)
      await onSuccess?.(values)
    } catch (error) {
      const mapped = toFormErrors(error, fieldErrorCodes)
      setFieldErrors(mapped.fieldErrors)
      setFormError(mapped.formError)
      setSubmitting(false)
    }
  }

  return { values, fieldErrors, formError, submitting, handleChange, handleSubmit }
}
