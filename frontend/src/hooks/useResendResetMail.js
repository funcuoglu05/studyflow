import { useState } from 'react'
import { useCountdown } from './useCountdown'
import { requestPasswordReset } from '../api/authService'

const RESEND_COOLDOWN_SECONDS = 60
const RESENT_MESSAGE = 'Wir haben dir eine neue E-Mail gesendet.'

/** Sendet die Mail erneut und sperrt danach für eine Minute. */
export function useResendResetMail(email) {
  const countdown = useCountdown()
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function resend() {
    if (sending || countdown.isRunning) return
    setSending(true)
    setFeedback(null)
    try {
      await requestPasswordReset(email)
      setFeedback({ variant: 'success', message: RESENT_MESSAGE })
      countdown.start(RESEND_COOLDOWN_SECONDS)
    } catch (error) {
      setFeedback({ variant: 'error', message: error.message })
    } finally {
      setSending(false)
    }
  }

  return { resend, sending, secondsLeft: countdown.secondsLeft, isLocked: countdown.isRunning, feedback }
}
