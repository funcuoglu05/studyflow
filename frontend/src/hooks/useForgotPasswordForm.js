import { useNavigate } from 'react-router-dom'
import { useAuthForm } from './useAuthForm'
import { requestPasswordReset } from '../api/authService'
import { validateForgotPassword } from '../utils/validation'
import { PATHS } from '../routes/paths'

const INITIAL_VALUES = Object.freeze({ email: '' })

export function useForgotPasswordForm() {
  const navigate = useNavigate()
  return useAuthForm({
    initialValues: INITIAL_VALUES,
    validate: validateForgotPassword,
    submit: ({ email }) => requestPasswordReset(email.trim()),
    // E-Mail nur im Router-State weitergeben, nicht in der URL.
    onSuccess: ({ email }) => navigate(PATHS.FORGOT_PASSWORD_SENT, { state: { email: email.trim() } }),
  })
}
