import { Navigate, useLocation } from 'react-router-dom'
import illustration from '../assets/illustrations/check-inbox.png'
import AuthCard from '../components/auth/AuthCard'
import AuthLayout from '../components/auth/AuthLayout'
import BackToLoginLink from '../components/auth/BackToLoginLink'
import ResendMailSection from '../components/auth/ResendMailSection'
import Button from '../components/ui/Button'
import { PATHS } from '../routes/paths'

const SUBTITLE =
  'Falls ein Konto mit deiner E-Mail-Adresse existiert, erhältst du einen Link zum Zurücksetzen deines Passworts.'
const MAIL_APP_URL = 'mailto:'

export default function CheckInboxPage() {
  const email = useLocation().state?.email
  // Ohne E-Mail (z. B. direkter Aufruf oder neuer Tab) zurück zum Formular.
  if (!email) return <Navigate to={PATHS.FORGOT_PASSWORD} replace />

  return (
    <AuthLayout illustration={illustration}>
      <AuthCard title="Überprüfe dein Postfach!" subtitle={SUBTITLE}>
        <Button href={MAIL_APP_URL}>E-Mail-Postfach öffnen</Button>
        <ResendMailSection email={email} />
        <hr className="mt-5 border-border-soft" />
        <BackToLoginLink />
      </AuthCard>
    </AuthLayout>
  )
}
