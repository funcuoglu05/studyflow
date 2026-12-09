import { Router } from 'express'
import { register, login, logout, me } from '../controllers/authController.js'
import { createOAuthHandlers } from '../controllers/oauthController.js'
import { googleProvider } from '../services/googleAuthService.js'
import { microsoftProvider } from '../services/microsoftAuthService.js'
import { validate } from '../middleware/validate.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRegister, validateLogin } from '../validators/authValidators.js'

const router = Router()

router.post('/register', validate(validateRegister), register)
router.post('/login', validate(validateLogin), login)
router.post('/logout', logout)
router.get('/me', requireAuth, me)

for (const provider of [googleProvider, microsoftProvider]) {
  const { start, callback } = createOAuthHandlers(provider)
  router.get(`/${provider.name}`, start)
  router.get(`/${provider.name}/callback`, callback)
}

export default router