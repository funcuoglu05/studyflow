import { Router } from 'express'
import { changeTaskStatus, createTask, deleteTask, listTasks, updateTask } from '../controllers/taskController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validate } from '../middleware/validate.js'
import { validateCreateTask, validateTaskStatus, validateUpdateTask } from '../validators/taskValidators.js'

const router = Router()

router.use(requireAuth)

router.get('/', listTasks)
router.post('/', validate(validateCreateTask), createTask)
router.put('/:id', validate(validateUpdateTask), updateTask)
router.patch('/:id/status', validate(validateTaskStatus), changeTaskStatus)
router.delete('/:id', deleteTask)

export default router
