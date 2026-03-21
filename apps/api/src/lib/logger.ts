import pino from 'pino'

import { env } from './env'

export const logger = pino({
  level: env.nodeEnv === 'production' ? 'info' : 'debug',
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
