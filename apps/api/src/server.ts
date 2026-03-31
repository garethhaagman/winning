import { createApp } from './app'
import { env } from './lib/env'
import { logger } from './lib/logger'

const app = createApp()

app.listen(env.port, () => {
  logger.info(`API listening on http://localhost:${env.port}`)
  logger.info(
    {
      auth: env.workosApiKey && env.workosClientId ? 'SET' : 'MISSING',
      github: env.githubAppId && env.githubAppPrivateKey ? 'SET' : 'MISSING',
      slack: env.slackClientId && env.slackClientSecret ? 'SET' : 'MISSING',
      linear: env.linearClientId && env.linearClientSecret ? 'SET' : 'MISSING',
      cerebras: env.cerebrasApiKey ? 'SET' : 'MISSING',
    },
    'Integration environment status'
  )
})
