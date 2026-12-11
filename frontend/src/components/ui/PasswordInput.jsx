import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import TextInput from './TextInput'

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  const ToggleIcon = visible ? EyeOff : Eye

  const toggleButton = (
    <button
      type="button"
      onClick={() => setVisible((current) => !current)}
      aria-label={visible ? 'Passwort verbergen' : 'Passwort anzeigen'}
      aria-pressed={visible}
      className="rounded-full p-1 text-ink transition hover:text-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40"
    >
      <ToggleIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
    </button>
  )

  return <TextInput icon={Lock} type={visible ? 'text' : 'password'} endAdornment={toggleButton} {...props} />
}
