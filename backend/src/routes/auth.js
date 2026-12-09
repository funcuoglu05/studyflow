import { Router } from 'express'
import { register, login, logout, me } from '../controllers/authController.js'
import { validate } from '../middleware/validate.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRegister, validateLogin } from '../validators/authValidators.js'

const router = Router()

router.post('/register', validate(validateRegister), register)
router.post('/login', validate(validateLogin), login)
router.post('/logout', logout)
router.get('/me', requireAuth, me)

export default router