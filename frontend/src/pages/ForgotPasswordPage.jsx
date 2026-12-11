import illustration from '../assets/illustrations/forgot-password.png'
import AuthCard from '../components/auth/AuthCard'
import AuthLayout from '../components/auth/AuthLayout'
import BackToLoginLink from '../components/auth/BackToLoginLink'
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm'

const SUBTITLE =
  'Kein Problem! Gib deine E-Mail-Adresse ein, und wir senden dir einen Link, um dein Passwort zurückzusetzen.'

export default function ForgotPasswordPage() {
  return (
    <AuthLayout illustration={illustration}>
      <AuthCard title="Passwort vergessen?" subtitle={SUBTITLE}>
        <ForgotPasswordForm />
        <BackToLoginLink />
      </AuthCard>
    </AuthLayout>
  )
}
