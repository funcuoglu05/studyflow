import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import healthRouter from './routes/health.js'
import authRouter from './routes/auth.js'
import modulesRouter from './routes/modules.js'
import tasksRouter from './routes/tasks.js'
import dashboardRouter from './routes/dashboard.js'
import notificationsRouter from './routes/notifications.js'
import { getClientOrigin } from './utils/clientOrigin.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

const app = express()

// Hinter einem Proxy (Render, Vercel) liefert req.ip erst damit die echte Client-IP,
// die z. B. das Rate-Limiting braucht. Wert = Anzahl der vorgeschalteten Proxys.
const trustProxyHops = Number.parseInt(process.env.TRUST_PROXY_HOPS ?? '', 10)
if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops)

app.use(cors({ origin: getClientOrigin(), credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/modules', modulesRouter)
app.use('/api/tasks', tasksRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/notifications', notificationsRouter)

app.use(notFound)
app.use(errorHandler)

export default app