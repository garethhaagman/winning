import type { Request, Response } from 'express'

import { prisma } from '../lib/prisma'
import type { ApiHealthResponse } from '@winning/shared-types'

export async function getHealth(_request: Request, response: Response) {
  let database: ApiHealthResponse['database']

  try {
    await prisma.$queryRaw`SELECT 1`
    database = {
      ok: true,
      message: 'Database connection is healthy',
    }
  } catch {
    database = {
      ok: false,
      message: 'Database is not available yet',
    }
  }

  const body: ApiHealthResponse = {
    ok: true,
    service: 'api',
    timestamp: new Date().toISOString(),
    database,
  }

  response.json(body)
}
