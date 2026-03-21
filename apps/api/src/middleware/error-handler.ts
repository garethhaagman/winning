import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'

import { AppError, errorResponse } from '../lib/http'
import { logger } from '../lib/logger'

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    'message' in error &&
    typeof error.statusCode === 'number' &&
    typeof error.message === 'string'
  ) {
    response
      .status(error.statusCode)
      .json(errorResponse('request_error', error.message))
    return
  }

  if (error instanceof ZodError) {
    response
      .status(400)
      .json(
        errorResponse(
          'validation_error',
          'Request validation failed',
          error.flatten()
        )
      )
    return
  }

  if (error instanceof AppError) {
    response
      .status(error.statusCode)
      .json(errorResponse(error.code, error.message, error.details))
    return
  }

  logger.error({ err: error }, 'Unhandled request error')
  response
    .status(500)
    .json(errorResponse('internal_error', 'Unexpected server error'))
}
