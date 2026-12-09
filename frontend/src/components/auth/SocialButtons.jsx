import Button from '../ui/Button'
import { GoogleIcon, MicrosoftIcon } from './ProviderIcons'

const COMING_SOON = 'Folgt in Kürze'

export default function SocialButtons({ googleLabel, microsoftLabel }) {
  const providers = [
    { label: googleLabel, Icon: GoogleIcon },
    { label: microsoftLabel, Icon: MicrosoftIcon },
  ]

  return (
    <div className="space-y-3">
      {providers.map(({ label, Icon }) => (
        <Button key={label} variant="secondary" disabled title={COMING_SOON}>
          <Icon />
          {label}
        </Button>
      ))}
    </div>
  )
}
