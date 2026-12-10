import { useResendResetMail } from '../../hooks/useResendResetMail'
import FormAlert from '../ui/FormAlert'

function resendLabel({ sending, isLocked, secondsLeft }) {
  if (sending) return 'Wird gesendet…'
  if (isLocked) return `Erneut senden in ${secondsLeft} s`
  return 'E-Mail erneut senden'
}

export default function ResendMailSection({ email }) {
  const resendState = useResendResetMail(email)
  const { resend, sending, isLocked, feedback } = resendState

  return (
    <div className="mt-6 space-y-3 text-center">
      <p className="text-ink">
        <strong className="block">Keine E-Mail erhalten?</strong>
        Überprüfe auch deinen Spam-Ordner.
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={sending || isLocked}
        className="rounded font-bold text-brand-purple hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40 disabled:cursor-not-allowed disabled:text-ink-soft/70 disabled:no-underline"
      >
        {resendLabel(resendState)}
      </button>
      {feedback && <FormAlert message={feedback.message} variant={feedback.variant} />}
    </div>
  )
}
