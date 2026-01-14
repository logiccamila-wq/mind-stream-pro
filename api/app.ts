/**
 * API Server Configuration
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import { rateLimit } from 'express-rate-limit'

// Import routes
import authRoutes from './routes/auth.js'
import dataRoutes from './routes/data.js'
import usersRoutes from './routes/users.js'
import adminRoutes from './routes/admin.js'
import clientsRoutes from './routes/clients.js'
import paymentsRoutes from './routes/payments.js'

// Load environment variables
dotenv.config()

const app: express.Application = express()

// Security middleware
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))

// Rate limiting - geral
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // limite de 100 requisições por IP
  message: 'Muitas requisições deste IP, tente novamente mais tarde.'
})

// Rate limiting - autenticação (mais restritivo)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // limite de 10 tentativas de autenticação
  message: 'Muitas tentativas de autenticação, tente novamente mais tarde.'
})

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined'))
}

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  })
})

app.get('/api/health', (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString()
  })
})

/**
 * API Routes
 */
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/data', generalLimiter, dataRoutes)
app.use('/api/users', generalLimiter, usersRoutes)
app.use('/api/admin', generalLimiter, adminRoutes)
app.use('/api/clients', generalLimiter, clientsRoutes)
app.use('/api/payments', generalLimiter, paymentsRoutes)

/**
 * Error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error)

  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production'
      ? 'Erro interno do servidor'
      : error.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack })
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada',
    path: req.path
  })
})

export default app
