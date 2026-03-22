import type { Request, Response } from 'express'

import { env } from '../lib/env'
import { AppError } from '../lib/http'
import { getAuthSession } from '../services/auth-service'
import {
  connectLinearFromCallback,
  connectGitHubFromCallback,
  connectSlackFromCallback,
  getLinearConnectUrl,
  getGitHubConnectUrl,
  getSlackConnectUrl,
} from '../services/oauth-integration-service'

async function requireAuthenticatedWorkOsUser(request: Request) {
  const session = await getAuthSession(request)

  if (!session.authenticated || !session.user) {
    throw new AppError('unauthorized', 'Authentication required', 401)
  }

  return session.user
}

export async function connectGitHubController(
  request: Request,
  response: Response
) {
  const returnTo =
    typeof request.query.returnTo === 'string' ? request.query.returnTo : '/'

  response.redirect(
    getGitHubConnectUrl({
      returnTo,
    })
  )
}

export async function githubCallbackController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const returnTo = await connectGitHubFromCallback({
    request,
    workosId: user.id,
  })

  response.redirect(`${env.appUrl}${returnTo}`)
}

export async function connectSlackController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const returnTo =
    typeof request.query.returnTo === 'string' ? request.query.returnTo : '/'

  response.redirect(
    getSlackConnectUrl({
      workosId: user.id,
      returnTo,
    })
  )
}

export async function connectLinearController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const returnTo =
    typeof request.query.returnTo === 'string' ? request.query.returnTo : '/'

  response.redirect(
    getLinearConnectUrl({
      workosId: user.id,
      returnTo,
    })
  )
}

export async function slackCallbackController(
  request: Request,
  response: Response
) {
  const returnTo = await connectSlackFromCallback(request)

  response.redirect(`${env.appUrl}${returnTo}`)
}

export async function linearCallbackController(
  request: Request,
  response: Response
) {
  const returnTo = await connectLinearFromCallback(request)

  response.redirect(`${env.appUrl}${returnTo}`)
}
