import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { httpError } from '../utils/httpError.js'
import { ERROR_CODES } from '../constants.js'

const SALT_ROUNDS = 10
const DUPLICATE_KEY = 11000

const emailTaken = () =>
  httpError(409, ERROR_CODES.EMAIL_TAKEN, 'Diese E-Mail-Adresse ist bereits registriert.')

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS)

export const normalizeEmail = (email) => email.trim().toLowerCase()

export async function registerUser({ name, email, password }) {
  const normalizedEmail = normalizeEmail(email)
  if (await User.exists({ email: normalizedEmail })) throw emailTaken()

  const passwordHash = await hashPassword(password)
  try {
    return await User.create({ name: name.trim(), email: normalizedEmail, passwordHash })
  } catch (err) {
    if (err.code === DUPLICATE_KEY) throw emailTaken()
    throw err
  }
}

export async function authenticate({ email, password }) {
  const user = await User.findOne({ email: normalizeEmail(email) })
  // Konten ohne Passwort (nur Google) werden wie falsche Zugangsdaten behandelt.
  const isValid = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash))
  if (!isValid) {
    throw httpError(401, ERROR_CODES.INVALID_CREDENTIALS, 'E-Mail oder Passwort ist falsch.')
  }
  return user
}