import { OAUTH_URLS } from '../../api/authService'
import Button from '../ui/Button'
import { GoogleIcon, MicrosoftIcon } from './ProviderIcons'

export default function SocialButtons({ googleLabel, microsoftLabel }) {
  const providers = [
    { label: googleLabel, Icon: GoogleIcon, href: OAUTH_URLS.google },
    { label: microsoftLabel, Icon: MicrosoftIcon, href: OAUTH_URLS.microsoft },
  ]

  return (
    <div className="space-y-3">
      {providers.map(({ label, Icon, href }) => (
        <Button key={href} variant="secondary" size="md" href={href}>
          <Icon />
          {label}
        </Button>
      ))}
    </div>
  )
}
