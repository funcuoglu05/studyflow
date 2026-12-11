import { PATHS } from '../../routes/paths'
import Button from '../ui/Button'
import AuthCard from './AuthCard'
import BackToLoginLink from './BackToLoginLink'

const SUBTITLE =
  'Dieser Link zum Zurücksetzen ist ungültig, abgelaufen oder wurde bereits verwendet. Fordere einfach einen neuen Link an.'

export default function InvalidResetLink() {
  return (
    <AuthCard title="Link ungültig oder abgelaufen" subtitle={SUBTITLE}>
      <Button to={PATHS.FORGOT_PASSWORD}>Neuen Link anfordern</Button>
      <BackToLoginLink />
    </AuthCard>
  )
}
