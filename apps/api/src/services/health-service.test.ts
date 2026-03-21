import { describe, expect, it, vi } from 'vitest'

import * as repository from '../repositories/health-repository'
import { getHealthStatus } from './health-service'

describe('getHealthStatus', () => {
  it('reports dependency status independently', async () => {
    vi.spyOn(repository, 'checkDatabaseHealth').mockResolvedValueOnce()
    vi.spyOn(repository, 'checkRedisHealth').mockRejectedValueOnce(
      new Error('down')
    )

    const result = await getHealthStatus()

    expect(result.service).toBe('api')
    expect(result.database.ok).toBe(true)
    expect(result.redis.ok).toBe(false)
  })
})
