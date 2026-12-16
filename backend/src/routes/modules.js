import { Router } from 'express'
import {
  listModules,
  createModule,
  getModule,
  updateModule,
  deleteModule,
} from '../controllers/moduleController.js'
import { listModuleTasks } from '../controllers/taskController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validate } from '../middleware/validate.js'
import { validateCreateModule, validateUpdateModule } from '../validators/moduleValidators.js'

const router = Router()

router.use(requireAuth)

router.get('/', listModules)
router.post('/', validate(validateCreateModule), createModule)
router.get('/:id', getModule)
router.get('/:id/tasks', listModuleTasks)
router.patch('/:id', validate(validateUpdateModule), updateModule)
router.delete('/:id', deleteModule)

export default router
