import Redis, { type RedisOptions } from 'ioredis'

import { env } from './env'

declare global {
  var redis: Redis | undefined
}

export function createRedisConnection(options: RedisOptions = {}) {
  return new Redis(env.redisUrl, {
    lazyConnect: true,
    ...options,
  })
}

export const redis = globalThis.redis ?? createRedisConnection()

if (env.nodeEnv !== 'production') {
  globalThis.redis = redis
}
