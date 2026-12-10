import crypto from 'node:crypto'
import { User } from '../models/User.js'
import { hashPassword, normalizeEmail } from './authService.js'
import { sendPasswordResetMail } from './mailService.js'
import { getClientOrigin } from '../utils/clientOrigin.js'
import { httpError } from '../utils/httpError.js'
import {
  ERROR_CODES,
  PASSWORD_RESET_TOKEN_BYTES,
  PASSWORD_RESET_TTL_MINUTES,
} from '../constants.js'

const RESET_PAGE_PATH = '/reset-password'
const MS_PER_MINUTE = 60 * 1000

export const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

/**
 * Erzeugt für ein bestehendes Konto ein neues Reset-Token (ersetzt ein älteres) und verschickt den Link.
 * Für unbekannte E-Mails passiert nichts – der Aufrufer antwortet in beiden Fällen gleich.
 */
export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: normalizeEmail(email) })
  if (!user) return

  const token = crypto.randomBytes(PASSWORD_RESET_TOKEN_BYTES).toString('hex')
  user.passwordResetTokenHash = hashResetToken(token)
  user.passwordResetExpiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MINUTES * MS_PER_MINUTE)
  await user.save()

  const resetUrl = `${getClientOrigin()}${RESET_PAGE_PATH}?token=${token}`
  // Nicht abwarten: gleiche Antwortzeit für bekannte und unbekannte E-Mails.
  sendPasswordResetMail({ to: user.email, resetUrl }).catch((err) =>
    console.error('Mail zum Zurücksetzen konnte nicht gesendet werden:', err.message)
  )
}

/** Setzt das Passwort, wenn das Token gültig und unbenutzt ist; das Token wird dabei verbraucht. */
export async function resetPassword({ token, password }) {
  const passwordHash = await hashPassword(password)
  // Atomar: Prüfen und Entwerten in einem Schritt, damit ein Token nur einmal funktioniert.
  const user = await User.findOneAndUpdate(
    { passwordResetTokenHash: hashResetToken(token), passwordResetExpiresAt: { $gt: new Date() } },
    {
      $set: { passwordHash, passwordChangedAt: new Date() },
      $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
    }
  )
  if (!user) {
    throw httpError(
      400,
      ERROR_CODES.INVALID_RESET_TOKEN,
      'Der Link zum Zurücksetzen ist ungültig oder abgelaufen.'
    )
  }
}
