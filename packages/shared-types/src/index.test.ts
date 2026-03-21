import { describe, expect, it } from 'vitest'

import { ApiHealthResponseSchema } from './index'

describe('ApiHealthResponseSchema', () => {
  it('parses the health response envelope', () => {
    const result = ApiHealthResponseSchema.parse({
      success: true,
      data: {
        service: 'api',
        timestamp: new Date().toISOString(),
        database: {
          ok: true,
          message: 'healthy',
        },
        redis: {
          ok: false,
          message: 'unavailable',
        },
      },
    })

    expect(result.data.service).toBe('api')
  })
})
