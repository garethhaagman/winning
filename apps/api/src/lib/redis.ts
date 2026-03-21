import Redis from 'ioredis'

import { env } from './env'

declare global {
  var redis: Redis | undefined
}

export const redis =
  globalThis.redis ?? new Redis(env.redisUrl, { lazyConnect: true })

if (env.nodeEnv !== 'production') {
  globalThis.redis = redis
}
