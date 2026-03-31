import { env } from './env'
import { createLogger } from './create-logger'

export const logger = createLogger(env.nodeEnv, {
  redact: {
    paths: [
      'req.headers.cookie',
      'req.headers.authorization',
      'request.headers.cookie',
      'request.headers.authorization',
    ],
    remove: true,
  },
})
