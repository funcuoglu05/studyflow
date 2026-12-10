import { Router } from 'express'
import {
  register,
  login,
  logout,
  me,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js'
import { createOAuthHandlers } from '../controllers/oauthController.js'
import { googleProvider } from '../services/googleAuthService.js'
import { microsoftProvider } from '../services/microsoftAuthService.js'
import { validate } from '../middleware/validate.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { forgotPasswordLimiter } from '../middleware/rateLimit.js'
import {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} from '../validators/authValidators.js'

const router = Router()

router.post('/register', validate(validateRegister), register)
router.post('/login', validate(validateLogin), login)
router.post('/logout', logout)
router.get('/me', requireAuth, me)
router.post('/forgot-password', forgotPasswordLimiter, validate(validateForgotPassword), forgotPassword)
router.post('/reset-password', validate(validateResetPassword), resetPassword)

for (const provider of [googleProvider, microsoftProvider]) {
  const { start, callback } = createOAuthHandlers(provider)
  router.get(`/${provider.name}`, start)
  router.get(`/${provider.name}/callback`, callback)
}

export default router