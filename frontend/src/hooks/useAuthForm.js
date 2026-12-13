import { useNavigate } from 'react-router-dom'
import { PATHS } from '../routes/paths'
import { useForm } from './useForm'

const FIELD_ERROR_CODES = Object.freeze({
  EMAIL_TAKEN: 'email',
})

/**
 * Formularlogik für die Auth-Seiten (siehe useForm).
 * Ohne onSuccess geht es nach dem Absenden zur Startseite.
 */
export function useAuthForm({ onSuccess, ...options }) {
  const navigate = useNavigate()
  return useForm({
    ...options,
    fieldErrorCodes: FIELD_ERROR_CODES,
    onSuccess: onSuccess ?? (() => navigate(PATHS.HOME, { replace: true })),
  })
}
