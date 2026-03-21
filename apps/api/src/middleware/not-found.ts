import type { Request, Response } from 'express'

import { errorResponse } from '../lib/http'

export function notFoundHandler(request: Request, response: Response) {
  response
    .status(404)
    .json(
      errorResponse(
        'not_found',
        `Route ${request.method} ${request.path} was not found`
      )
    )
}
