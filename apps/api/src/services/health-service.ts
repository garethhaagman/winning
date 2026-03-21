import type { ApiHealth } from '@winning/shared-types'

import {
  checkDatabaseHealth,
  checkRedisHealth,
} from '../repositories/health-repository'

async function resolveDependencyStatus(check: () => Promise<void>) {
  try {
    await check()
    return {
      ok: true,
      message: 'Connection is healthy',
    }
  } catch {
    return {
      ok: false,
      message: 'Connection is not available',
    }
  }
}

export async function getHealthStatus(): Promise<ApiHealth> {
  const [database, redis] = await Promise.all([
    resolveDependencyStatus(checkDatabaseHealth),
    resolveDependencyStatus(checkRedisHealth),
  ])

  return {
    service: 'api',
    timestamp: new Date().toISOString(),
    database,
    redis,
  }
}
