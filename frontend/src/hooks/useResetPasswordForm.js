import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth'
import { useAuthForm } from './useAuthForm'
import { INVALID_RESET_TOKEN, resetPassword } from '../api/authService'
import { validateResetPassword } from '../utils/validation'
import { PATHS } from '../routes/paths'

const INITIAL_VALUES = Object.freeze({ password: '', passwordConfirm: '' })

export function useResetPasswordForm(token) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isLinkInvalid, setLinkInvalid] = useState(!token)

  async function submit({ password }) {
    try {
      await resetPassword({ token, password })
    } catch (error) {
      if (error.code === INVALID_RESET_TOKEN) setLinkInvalid(true)
      throw error
    }
  }

  async function onSuccess() {
    // Der Server beendet alte Sitzungen; eine evtl. noch geladene Sitzung auch hier verwerfen.
    if (user) await logout()
    navigate(PATHS.RESET_PASSWORD_SUCCESS, { replace: true })
  }

  const form = useAuthForm({ initialValues: INITIAL_VALUES, validate: validateResetPassword, submit, onSuccess })
  return { ...form, isLinkInvalid }
}
