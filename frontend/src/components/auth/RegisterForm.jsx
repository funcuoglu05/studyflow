import { Mail, User } from 'lucide-react'
import { useRegisterForm } from '../../hooks/useRegisterForm'
import { NAME_MAX_LENGTH } from '../../utils/validation'
import Button from '../ui/Button'
import FormAlert from '../ui/FormAlert'
import PasswordInput from '../ui/PasswordInput'
import TextInput from '../ui/TextInput'

export default function RegisterForm() {
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = useRegisterForm()

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3">
      <TextInput
        icon={User}
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={NAME_MAX_LENGTH}
        value={values.name}
        onChange={handleChange}
        error={fieldErrors.name}
      />
      <TextInput
        icon={Mail}
        label="E-Mail-Adresse"
        name="email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={fieldErrors.email}
      />
      <PasswordInput
        label="Passwort"
        name="password"
        autoComplete="new-password"
        value={values.password}
        onChange={handleChange}
        error={fieldErrors.password}
      />
      <PasswordInput
        label="Passwort wiederholen"
        name="passwordConfirm"
        autoComplete="new-password"
        value={values.passwordConfirm}
        onChange={handleChange}
        error={fieldErrors.passwordConfirm}
      />
      <FormAlert message={formError} />
      <div className="pt-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Wird registriert…' : 'Registrieren'}
        </Button>
      </div>
    </form>
  )
}
