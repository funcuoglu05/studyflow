import { rateLimit } from 'express-rate-limit'
import { httpError } from '../utils/httpError.js'
import { ERROR_CODES, FORGOT_PASSWORD_RATE_LIMIT } from '../constants.js'

export const forgotPasswordLimiter = rateLimit({
  ...FORGOT_PASSWORD_RATE_LIMIT,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(
      httpError(
        429,
        ERROR_CODES.TOO_MANY_REQUESTS,
        'Zu viele Anfragen. Bitte versuche es in einigen Minuten erneut.'
      )
    ),
})
