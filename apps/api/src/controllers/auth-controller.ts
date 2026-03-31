import type { Request, Response } from 'express'

import { env } from '../lib/env'
import { successResponse } from '../lib/http'
import { logger } from '../lib/logger'
import { generateCsrfToken, isMockAuthEnabled } from '../lib/workos'
import {
  authenticateWithCode,
  createMockAuthentication,
  getAuthorizationUrl,
  getAuthSession,
  getAuthSessionCookieOptions,
  getLogoutUrl,
  getSessionCookieName,
} from '../services/auth-service'
import { syncUserOnLogin } from '../services/user-service'

export async function getAuthSessionController(
  request: Request,
  response: Response
) {
  const session = await getAuthSession(request)

  response.json(successResponse(session))
}

export function getCsrfTokenController(request: Request, response: Response) {
  const csrfToken = generateCsrfToken(request, response)

  response.json(
    successResponse({
      csrfToken,
    })
  )
}

export function loginController(request: Request, response: Response) {
  const returnTo =
    typeof request.query.returnTo === 'string' ? request.query.returnTo : '/'

  if (isMockAuthEnabled()) {
    void handleMockAuth(response, returnTo)
    return
  }

  const authorizationUrl = getAuthorizationUrl({
    returnTo,
    screenHint: 'sign-in',
  })

  response.redirect(authorizationUrl)
}

export function signUpController(request: Request, response: Response) {
  const returnTo =
    typeof request.query.returnTo === 'string' ? request.query.returnTo : '/'

  if (isMockAuthEnabled()) {
    void handleMockAuth(response, returnTo)
    return
  }

  const authorizationUrl = getAuthorizationUrl({
    returnTo,
    screenHint: 'sign-up',
  })

  response.redirect(authorizationUrl)
}

export async function callbackController(request: Request, response: Response) {
  const code = typeof request.query.code === 'string' ? request.query.code : ''

  if (!code) {
    response.redirect(env.appUrl)
    return
  }

  try {
    const authentication = await authenticateWithCode(request, code)

    await syncUserOnLogin(authentication.user)

    response.cookie(
      getSessionCookieName(),
      authentication.sealedSession,
      getAuthSessionCookieOptions()
    )
    response.redirect(`${env.appUrl}${authentication.returnTo}`)
  } catch (error) {
    logger.error({ err: error }, 'WorkOS callback failed')
    response.redirect(env.appUrl)
  }
}

export async function logoutController(request: Request, response: Response) {
  const logoutUrl = await getLogoutUrl(request)

  response.clearCookie(getSessionCookieName(), getAuthSessionCookieOptions())
  response.json(
    successResponse({
      logoutUrl,
    })
  )
}

async function handleMockAuth(response: Response, returnTo: string) {
  try {
    const authentication = await createMockAuthentication(returnTo)

    await syncUserOnLogin(authentication.user)

    response.cookie(
      getSessionCookieName(),
      authentication.sealedSession,
      getAuthSessionCookieOptions()
    )
    response.redirect(`${env.appUrl}${authentication.returnTo}`)
  } catch (error) {
    logger.error({ err: error }, 'Mock auth login failed')
    response.redirect(env.appUrl)
  }
}
