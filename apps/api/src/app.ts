import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import pinoHttp from 'pino-http'

import { env } from './lib/env'
import { logger } from './lib/logger'
import { createDocsRouter } from './lib/openapi'
import { errorHandler } from './middleware/error-handler'
import { notFoundHandler } from './middleware/not-found'
import { apiRoutes } from './routes'

export function createApp() {
  const app = express()

  app.use(
    pinoHttp({
      logger,
      serializers: {
        req(request) {
          return {
            id: request.id,
            method: request.method,
            url: request.originalUrl ?? request.url,
            remoteAddress: request.remoteAddress,
          }
        },
        res(response) {
          return {
            statusCode: response.statusCode,
          }
        },
      },
      customSuccessMessage(request, response) {
        return `${request.method} ${request.originalUrl ?? request.url} -> ${response.statusCode}`
      },
      customErrorMessage(request, response) {
        return `${request.method} ${request.originalUrl ?? request.url} -> ${response.statusCode}`
      },
    })
  )
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  )
  app.use(cookieParser())
  app.use(
    '/api/integrations/github/webhook',
    express.raw({ type: 'application/json' })
  )
  app.use(express.json())
  app.use(express.urlencoded({ extended: false }))

  if (env.nodeEnv === 'development') {
    app.use('/docs', createDocsRouter())
  }

  app.use('/api', apiRoutes)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
