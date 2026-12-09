import { useAuth } from './useAuth'
import { useAuthForm } from './useAuthForm'
import { validateLogin } from '../utils/validation'

const INITIAL_VALUES = Object.freeze({ email: '', password: '' })

export function useLoginForm() {
  const { login } = useAuth()
  return useAuthForm({
    initialValues: INITIAL_VALUES,
    validate: validateLogin,
    submit: ({ email, password }) => login({ email: email.trim(), password }),
  })
}
