import { User } from '../models/User.js'
import { normalizeEmail } from './authService.js'
import { httpError } from '../utils/httpError.js'
import { ERROR_CODES, NAME_MAX_LENGTH } from '../constants.js'

function displayName(name, email) {
  const fallback = email.split('@')[0]
  return (name?.trim() || fallback).slice(0, NAME_MAX_LENGTH)
}

/**
 * Sucht den Nutzer zur Anbieter-Identität, verknüpft sonst ein Konto mit gleicher E-Mail
 * (nur wenn der Anbieter die E-Mail verlässlich bestätigt) oder legt ein neues Konto an.
 * @param {string} idField Feld im User-Modell, z. B. "googleId"
 * @param {{ providerId: string, email: string, name?: string, allowEmailLinking: boolean }} profile
 */
export async function findOrCreateOAuthUser(idField, { providerId, email, name, allowEmailLinking }) {
  const normalizedEmail = normalizeEmail(email)

  const linkedUser = await User.findOne({ [idField]: providerId })
  if (linkedUser) return linkedUser

  const existingUser = await User.findOne({ email: normalizedEmail })
  if (existingUser) {
    if (!allowEmailLinking) {
      throw httpError(409, ERROR_CODES.EMAIL_TAKEN, 'E-Mail existiert bereits, keine automatische Verknüpfung')
    }
    if (existingUser[idField]) throw new Error('E-Mail ist mit einem anderen Anbieterkonto verknüpft')
    existingUser[idField] = providerId
    return existingUser.save()
  }

  return User.create({ name: displayName(name, normalizedEmail), email: normalizedEmail, [idField]: providerId })
}
