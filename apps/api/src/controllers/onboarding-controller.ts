import type { Request, Response } from 'express'

import { CompleteOnboardingRequestSchema } from '@winning/types'
import { AppError, successResponse } from '../lib/http'
import { getAuthSession } from '../services/auth-service'
import {
  completeOnboarding,
  getOnboardingStatus,
} from '../services/user-service'

function requireAuthenticatedUser(session: {
  authenticated: boolean
  user: { id: string } | null
}) {
  if (!session.authenticated || !session.user) {
    throw new AppError('unauthorized', 'Authentication required', 401)
  }

  return session.user
}

export async function getOnboardingStatusController(
  request: Request,
  response: Response
) {
  const session = await getAuthSession(request)
  const user = requireAuthenticatedUser(session)
  const status = await getOnboardingStatus(user.id)

  response.json(successResponse(status))
}

export async function completeOnboardingController(
  request: Request,
  response: Response
) {
  const session = await getAuthSession(request)
  const user = requireAuthenticatedUser(session)

  const body = CompleteOnboardingRequestSchema.parse(request.body)
  const status = await completeOnboarding(user.id, body.role)

  response.json(successResponse(status))
}
