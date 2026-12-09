import { Mail } from 'lucide-react'
import { useLoginForm } from '../../hooks/useLoginForm'
import Button from '../ui/Button'
import FormAlert from '../ui/FormAlert'
import PasswordInput from '../ui/PasswordInput'
import TextInput from '../ui/TextInput'

export default function LoginForm() {
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = useLoginForm()

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3">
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
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        error={fieldErrors.password}
      />
      <div className="text-right">
        <button
          type="button"
          disabled
          title="Folgt in Kürze"
          className="text-link disabled:cursor-not-allowed disabled:opacity-70"
        >
          Passwort vergessen?
        </button>
      </div>
      <FormAlert message={formError} />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Wird angemeldet…' : 'Anmelden'}
      </Button>
    </form>
  )
}
