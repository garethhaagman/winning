import type { Request, Response } from 'express'

import { successResponse } from '../lib/http'

export function getRoot(_request: Request, response: Response) {
  response.json(
    successResponse({
      name: 'winning-api',
      status: 'running',
    })
  )
}
