import { Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLoginForm } from '../../hooks/useLoginForm'
import { PATHS } from '../../routes/paths'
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
        <Link
          to={PATHS.FORGOT_PASSWORD}
          className="rounded text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40"
        >
          Passwort vergessen?
        </Link>
      </div>
      <FormAlert message={formError} />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Wird angemeldet…' : 'Anmelden'}
      </Button>
    </form>
  )
}
