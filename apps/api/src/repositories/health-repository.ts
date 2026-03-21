import { prisma } from '../lib/prisma'
import { redis } from '../lib/redis'

export async function checkDatabaseHealth() {
  await prisma.$queryRaw`SELECT 1`
}

export async function checkRedisHealth() {
  const result = await redis.ping()

  if (result !== 'PONG') {
    throw new Error('Redis ping failed')
  }
}
