import { useSearchParams } from 'react-router-dom'
import FormAlert from '../ui/FormAlert'

const ERROR_PARAM = 'error'
const loginFailed = (provider) =>
  `Die Anmeldung mit ${provider} ist fehlgeschlagen. Bitte versuche es erneut.`

// Zentrale Fehlertexte für ?error=… nach einer Anmeldung über einen Anbieter
const ERROR_MESSAGES = Object.freeze({
  google: loginFailed('Google'),
  microsoft: loginFailed('Microsoft'),
  microsoft_email_taken:
    'Für diese E-Mail-Adresse besteht bereits ein Konto. Bitte melde dich mit E-Mail und Passwort an.',
})

export default function OAuthErrorAlert() {
  const [searchParams] = useSearchParams()
  const message = ERROR_MESSAGES[searchParams.get(ERROR_PARAM)]
  if (!message) return null
  return (
    <div className="mb-4">
      <FormAlert message={message} />
    </div>
  )
}
