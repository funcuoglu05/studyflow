import { useAuth } from './useAuth'
import { useAuthForm } from './useAuthForm'
import { validateRegister } from '../utils/validation'

const INITIAL_VALUES = Object.freeze({ name: '', email: '', password: '', passwordConfirm: '' })

export function useRegisterForm() {
  const { register } = useAuth()
  return useAuthForm({
    initialValues: INITIAL_VALUES,
    validate: validateRegister,
    submit: ({ name, email, password }) =>
      register({ name: name.trim(), email: email.trim(), password }),
  })
}
