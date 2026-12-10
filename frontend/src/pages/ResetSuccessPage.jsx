import illustration from '../assets/illustrations/reset-success.png'
import AuthCard from '../components/auth/AuthCard'
import AuthLayout from '../components/auth/AuthLayout'
import SuccessBadge from '../components/auth/SuccessBadge'
import Button from '../components/ui/Button'
import { PATHS } from '../routes/paths'

const SUBTITLE = 'Dein neues Passwort wurde gespeichert. Du kannst dich jetzt wieder anmelden.'

export default function ResetSuccessPage() {
  return (
    <AuthLayout illustration={illustration}>
      <AuthCard title="Passwort erfolgreich geändert!" subtitle={SUBTITLE} icon={<SuccessBadge />}>
        <Button to={PATHS.LOGIN}>Zur Anmeldung</Button>
      </AuthCard>
    </AuthLayout>
  )
}
