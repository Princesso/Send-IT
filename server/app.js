import express from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'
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

  app.use(bodyParser.urlencoded({ extended: false }))

  app.use(
    cors({
      origin: '*',
      methods: 'GET, HEAD, PUT, PATCH, POST, DELETE, OPTIONS',
      preflightContinue: false,
      optionsSuccessStatus: 204
    })
  )

  app.all('/*', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Headers', 'X-Requested-With')
    next()
  })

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
