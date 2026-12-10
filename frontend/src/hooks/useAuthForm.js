import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PATHS } from '../routes/paths'

const FIELD_ERROR_CODES = Object.freeze({
  EMAIL_TAKEN: 'email',
})

function toFormErrors(error) {
  if (error.code === 'VALIDATION_ERROR' && error.fields) {
    return { fieldErrors: error.fields, formError: null }
  }
  const field = FIELD_ERROR_CODES[error.code]
  if (field) return { fieldErrors: { [field]: error.message }, formError: null }
  return { fieldErrors: {}, formError: error.message }
}

/**
 * Gemeinsame Formularlogik für Login und Registrierung:
 * Werte, Clientprüfung, Ladezustand und Abbildung der API-Fehler.
 * Ohne onSuccess geht es nach dem Absenden zur Startseite.
 */
export function useAuthForm({ initialValues, validate, submit, onSuccess }) {
  const navigate = useNavigate()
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
      if (onSuccess) await onSuccess(values)
      else navigate(PATHS.HOME, { replace: true })
    } catch (error) {
      const mapped = toFormErrors(error)
      setFieldErrors(mapped.fieldErrors)
      setFormError(mapped.formError)
      setSubmitting(false)
    }
  }

  return { values, fieldErrors, formError, submitting, handleChange, handleSubmit }
}
