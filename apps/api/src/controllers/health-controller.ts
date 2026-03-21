import type { Request, Response } from 'express'

import { successResponse } from '../lib/http'
import { getHealthStatus } from '../services/health-service'

export async function getHealth(_request: Request, response: Response) {
  const health = await getHealthStatus()

  response.json(successResponse(health))
}
