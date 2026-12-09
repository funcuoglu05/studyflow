import { Router } from 'express'
import { isConnected } from '../db.js'

const router = Router()

router.get('/', (req, res) => {
  res.json({ status: 'ok', database: isConnected() ? 'verbunden' : 'nicht verbunden' })
})

export default router