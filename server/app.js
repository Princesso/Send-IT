import express from 'express'
import cors from 'cors'
import config from './config'
import helmet from 'helmet'
import swagger from 'swagger-ui-express'
import swaggerDocument from '../swagger.js'
import parcelRoute from './routes/parcels'
import userRoute from './routes/users'
import authRoute from './routes/auth'
import { errorHandler, notFound } from './middleware/errorHandler'

/**
 * Build the Express application. It does not listen on a port or touch the
 * database schema, so tests can import it without side effects; see
 * server.js for the process entry point.
 */
export const createApp = () => {
  const app = express()

  app.disable('x-powered-by')
  // Security headers. Swagger UI at /docs needs inline scripts and styles.
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'script-src': ["'self'", "'unsafe-inline'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https:'],
        'img-src': ["'self'", 'data:', 'https:'],
      },
    },
  }))

  // Limit request bodies; oversized bodies get a JSON 413 from the error handler.
  app.use(express.json({ limit: config.bodyLimit }))
  app.use(express.urlencoded({ extended: false, limit: config.bodyLimit }))

  const allowAnyOrigin = config.corsOrigins.includes('*')
  app.use(cors({
    origin: allowAnyOrigin ? '*' : config.corsOrigins,
    methods: 'GET, HEAD, PUT, PATCH, POST, DELETE, OPTIONS',
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: 204,
  }))

  app.use('/api/v1/auth', authRoute)
  app.use('/api/v1/parcels', parcelRoute)
  app.use('/api/v1/users', userRoute)
  app.use('/docs', swagger.serve, swagger.setup(swaggerDocument))

  app.get('/', (req, res) => res.status(200).json({ msg: 'Welcome to Send-It API.' }))

  app.use(notFound)
  app.use(errorHandler)

  return app
}

export default createApp()
