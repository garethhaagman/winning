import cors from 'cors'
import express from 'express'

import { env } from './lib/env'
import { healthRoutes } from './routes/health-routes'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: env.corsOrigin,
    })
  )
  app.use(express.json())

  app.get('/', (_request, response) => {
    response.json({
      name: 'winning-api',
      status: 'running',
    })
  })

  app.use('/api', healthRoutes)

  return app
}
