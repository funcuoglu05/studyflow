import Button from '../ui/Button'
import FormAlert from '../ui/FormAlert'
import PasswordInput from '../ui/PasswordInput'

/** Darstellung des Formulars; die Logik kommt aus useResetPasswordForm (auf der Seite). */
export default function ResetPasswordForm({ form }) {
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = form

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3">
      <PasswordInput
        label="Neues Passwort"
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
          {submitting ? 'Wird gespeichert…' : 'Passwort zurücksetzen'}
        </Button>
      </div>
    </form>
  )
}
