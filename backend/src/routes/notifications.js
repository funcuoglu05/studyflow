import { Router } from 'express'
import { listNotifications, markNotificationsRead } from '../controllers/notificationController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validate } from '../middleware/validate.js'
import { validateMarkRead } from '../validators/notificationValidators.js'

const router = Router()

router.use(requireAuth)

router.get('/', listNotifications)
router.patch('/read', validate(validateMarkRead), markNotificationsRead)

export default router
