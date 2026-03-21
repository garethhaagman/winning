import { createApp } from './app'
import { env } from './lib/env'
import { logger } from './lib/logger'

const app = createApp()

app.listen(env.port, () => {
  logger.info(`API listening on http://localhost:${env.port}`)
  logger.info(
    Object.fromEntries(
      Object.entries(env).map(([key, value]) => [
        key,
        value === undefined
          ? 'MISSING'
          : typeof value === 'string' && value.length > 0
            ? 'SET'
            : String(value),
      ])
    ),
    'Environment configuration status'
  )
})
