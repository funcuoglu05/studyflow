import jwt from 'jsonwebtoken'
import { TOKEN_TTL_SECONDS } from '../constants.js'

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET ist nicht gesetzt')
  return secret
}

export function signToken(userId) {
  return jwt.sign({ sub: userId }, getSecret(), { expiresIn: TOKEN_TTL_SECONDS })
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret())
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_TTL_SECONDS * 1000,
  }
}