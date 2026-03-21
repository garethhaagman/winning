import cors from 'cors'
import express from 'express'
import pinoHttp from 'pino-http'

import { env } from './lib/env'
import { logger } from './lib/logger'
import { errorHandler } from './middleware/error-handler'
import { notFoundHandler } from './middleware/not-found'
import { apiRoutes } from './routes'

export function createApp() {
  const app = express()

  app.use(pinoHttp({ logger }))
  app.use(
    cors({
      origin: env.corsOrigin,
    })
  )
  app.use(express.json())

  app.use('/api', apiRoutes)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
