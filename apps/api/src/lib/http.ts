import type {
  ApiErrorEnvelope,
  ApiSuccessEnvelope,
} from '@winning/shared-types'

export class AppError extends Error {
  code: string
  statusCode: number
  details?: unknown

  constructor(
    code: string,
    message: string,
    statusCode = 500,
    details?: unknown
  ) {
    super(message)
    this.code = code
    this.statusCode = statusCode
    this.details = details
  }
}

export function successResponse<T>(data: T): ApiSuccessEnvelope<T> {
  return {
    success: true,
    data,
  }
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiErrorEnvelope {
  return {
    success: false,
    error: {
      code,
      message,
      details,
    },
  }
}
