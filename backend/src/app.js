import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import healthRouter from './routes/health.js'
import authRouter from './routes/auth.js'
import { getClientOrigin } from './utils/clientOrigin.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

const app = express()

app.use(cors({ origin: getClientOrigin(), credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)

app.use(notFound)
app.use(errorHandler)

export default app