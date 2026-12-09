import { Calendar, CircleCheck } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard'
import AuthLayout from '../components/auth/AuthLayout'
import ProgressBarsIcon from '../components/auth/ProgressBarsIcon'
import Divider from '../components/auth/Divider'
import LoginForm from '../components/auth/LoginForm'
import OAuthErrorAlert from '../components/auth/OAuthErrorAlert'
import SocialButtons from '../components/auth/SocialButtons'
import { PATHS } from '../routes/paths'

const FEATURES = [
  { icon: Calendar, label: 'Planen' },
  { icon: CircleCheck, label: 'Organisieren' },
  { icon: ProgressBarsIcon, label: 'Fortschritt\nverfolgen' },
]

const FOOTER = { text: 'Noch kein Konto?', linkLabel: 'Jetzt registrieren', to: PATHS.REGISTER }

export default function LoginPage() {
  return (
    <AuthLayout brandSubtitle="Melde dich an und starte deinen Flow." features={FEATURES} featureVariant="square">
      <AuthCard title="Willkommen zurück!" subtitle="Melde dich an und starte deinen Flow." footer={FOOTER}>
        <OAuthErrorAlert />
        <LoginForm />
        <div className="mt-5 space-y-4">
          <Divider label="oder fortfahren mit" />
          <SocialButtons googleLabel="Mit Google fortfahren" microsoftLabel="Mit Microsoft fortfahren" />
        </div>
      </AuthCard>
    </AuthLayout>
  )
}
