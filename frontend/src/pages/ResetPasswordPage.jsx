import { useSearchParams } from 'react-router-dom'
import illustration from '../assets/illustrations/reset-password.png'
import AuthCard from '../components/auth/AuthCard'
import AuthLayout from '../components/auth/AuthLayout'
import BackToLoginLink from '../components/auth/BackToLoginLink'
import InvalidResetLink from '../components/auth/InvalidResetLink'
import ResetPasswordForm from '../components/auth/ResetPasswordForm'
import { useResetPasswordForm } from '../hooks/useResetPasswordForm'

const TOKEN_PARAM = 'token'
const SUBTITLE = 'Lege ein neues, sicheres Passwort für dein StudyFlow-Konto fest.'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const form = useResetPasswordForm(searchParams.get(TOKEN_PARAM))

  return (
    <AuthLayout illustration={illustration}>
      {form.isLinkInvalid ? (
        <InvalidResetLink />
      ) : (
        <AuthCard title="Neues Passwort erstellen" subtitle={SUBTITLE}>
          <ResetPasswordForm form={form} />
          <BackToLoginLink />
        </AuthCard>
      )}
    </AuthLayout>
  )
}
