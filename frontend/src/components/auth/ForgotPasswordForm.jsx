import { Mail } from 'lucide-react'
import { useForgotPasswordForm } from '../../hooks/useForgotPasswordForm'
import Button from '../ui/Button'
import FormAlert from '../ui/FormAlert'
import TextInput from '../ui/TextInput'

export default function ForgotPasswordForm() {
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = useForgotPasswordForm()

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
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
      <FormAlert message={formError} />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Wird gesendet…' : 'Link zum Zurücksetzen senden'}
      </Button>
    </form>
  )
}
