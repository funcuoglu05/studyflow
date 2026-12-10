import { Layers, Zap } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard'
import AuthLayout from '../components/auth/AuthLayout'
import ProgressBarsIcon from '../components/auth/ProgressBarsIcon'
import Divider from '../components/auth/Divider'
import RegisterForm from '../components/auth/RegisterForm'
import OAuthErrorAlert from '../components/auth/OAuthErrorAlert'
import SocialButtons from '../components/auth/SocialButtons'
import { PATHS } from '../routes/paths'

const FEATURES = [
  { icon: Zap, label: 'Schneller\nStart' },
  { icon: Layers, label: 'Alle Module\nan einem Ort' },
  { icon: ProgressBarsIcon, label: 'Dein Studium\nim Flow' },
]

const FOOTER = { text: 'Bereits ein Konto?', linkLabel: 'Jetzt anmelden', to: PATHS.LOGIN }

const BRAND_SUBTITLE = 'Erstelle dein kostenloses StudyFlow-Konto und starte organisiert in dein Studium.'

export default function RegisterPage() {
  return (
    <AuthLayout brandSubtitle={BRAND_SUBTITLE} features={FEATURES} featureVariant="circle">
      <AuthCard title="Konto erstellen" subtitle="Nur wenige Schritte bis zu deinem StudyFlow-Konto." footer={FOOTER}>
        <OAuthErrorAlert />
        <RegisterForm />
        <div className="mt-5 space-y-4">
          <Divider label="oder registrieren mit" />
          <SocialButtons googleLabel="Mit Google registrieren" microsoftLabel="Mit Microsoft registrieren" />
        </div>
      </AuthCard>
    </AuthLayout>
  )
}
