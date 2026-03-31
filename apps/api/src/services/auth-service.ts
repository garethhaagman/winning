import type { Request } from 'express'
import type { AuthSession, AuthUser } from '@winning/types'
import { AppError } from '../lib/http'
import {
  authCookieOptions,
  authSessionCookieName,
  createWorkOsClient,
  isMockAuthEnabled,
  isWorkOsConfigured,
} from '../lib/workos'
import { env } from '../lib/env'
import { getUserRole } from './user-service'
import { syncUserOnLogin } from './user-service'

function assertWorkOsConfigured() {
  if (!isWorkOsConfigured()) {
    throw new AppError(
      'auth_not_configured',
      'WorkOS authentication is not configured',
      503
    )
  }
}

function normalizeReturnTo(returnTo?: string | null) {
  if (!returnTo || !returnTo.startsWith('/')) {
    return '/'
  }

  return returnTo
}

function encodeState(returnTo?: string | null) {
  return JSON.stringify({
    returnTo: normalizeReturnTo(returnTo),
  })
}

function decodeState(state?: string | null) {
  if (!state) {
    return '/'
  }

  try {
    const parsed = JSON.parse(state) as { returnTo?: string }

    return normalizeReturnTo(parsed.returnTo)
  } catch {
    return '/'
  }
}

function mapAuthUser(user: {
  id: string
  email: string
  firstName?: string | null
  lastName?: string | null
  profilePictureUrl?: string | null
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    profilePictureUrl: user.profilePictureUrl ?? null,
  }
}

type MockAuthSessionData = {
  user: AuthUser
}

function encodeMockAuthSession(data: MockAuthSessionData) {
  return Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
}

function decodeMockAuthSession(sessionData?: string | null) {
  if (!sessionData) {
    return null
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(sessionData, 'base64url').toString('utf8')
    ) as MockAuthSessionData

    if (!parsed.user?.id || !parsed.user?.email) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

export function getAuthSessionCookieOptions() {
  return authCookieOptions
}

export function getSessionCookieName() {
  return authSessionCookieName
}

export function getAuthorizationUrl(options?: {
  returnTo?: string | null
  screenHint?: 'sign-in' | 'sign-up'
}) {
  assertWorkOsConfigured()

  const workos = createWorkOsClient()

  return workos.userManagement.getAuthorizationUrl({
    provider: 'authkit',
    clientId: env.workosClientId,
    redirectUri: env.workosRedirectUri,
    screenHint: options?.screenHint,
    state: encodeState(options?.returnTo),
  })
}

export async function authenticateWithCode(request: Request, code: string) {
  if (isMockAuthEnabled()) {
    throw new AppError(
      'mock_auth_callback_not_supported',
      'Mock auth does not use the WorkOS callback flow',
      400
    )
  }

  assertWorkOsConfigured()

  const workos = createWorkOsClient()
  const state =
    typeof request.query.state === 'string' ? request.query.state : null
  const returnTo = decodeState(state)

  const authentication = await workos.userManagement.authenticateWithCode({
    clientId: env.workosClientId,
    code,
    session: {
      sealSession: true,
      cookiePassword: env.workosCookiePassword,
    },
  })

  return {
    sealedSession: authentication.sealedSession,
    returnTo,
    user: mapAuthUser(authentication.user),
  }
}

export async function createMockAuthentication(returnTo?: string | null) {
  const user = mapAuthUser({
    id: `mock:${env.mockAuthEmail}`,
    email: env.mockAuthEmail,
    firstName: env.mockAuthFirstName,
    lastName: env.mockAuthLastName,
    profilePictureUrl: null,
  })

  return {
    sealedSession: encodeMockAuthSession({ user }),
    returnTo: normalizeReturnTo(returnTo),
    user,
  }
}

export async function getAuthSession(request: Request): Promise<AuthSession> {
  const unauthenticated: AuthSession = {
    authenticated: false,
    user: null,
    role: null,
    integrations: {
      github: false,
      slack: false,
      linear: false,
    },
  }

  if (isMockAuthEnabled()) {
    const sessionData = decodeMockAuthSession(
      request.cookies[authSessionCookieName]
    )

    if (!sessionData) {
      return unauthenticated
    }

    await syncUserOnLogin(sessionData.user)

    const userRole = await getUserRole(sessionData.user.id)

    return {
      authenticated: true,
      user: sessionData.user,
      role: userRole.role,
      integrations: userRole.integrations,
    }
  }

  if (!isWorkOsConfigured()) {
    return unauthenticated
  }

  const sessionData = request.cookies[authSessionCookieName]

  if (!sessionData) {
    return unauthenticated
  }

  try {
    const workos = createWorkOsClient()
    const session = workos.userManagement.loadSealedSession({
      sessionData,
      cookiePassword: env.workosCookiePassword!,
    })
    const result = await session.authenticate()

    if (!result.authenticated) {
      return unauthenticated
    }

    const user = mapAuthUser(result.user)
    const userRole = await getUserRole(user.id)

    return {
      authenticated: true,
      user,
      role: userRole.role,
      integrations: userRole.integrations,
    }
  } catch {
    return unauthenticated
  }
}

export async function getLogoutUrl(request: Request) {
  if (isMockAuthEnabled()) {
    return env.workosLogoutRedirectUri
  }

  assertWorkOsConfigured()

  const sessionData = request.cookies[authSessionCookieName]

  if (!sessionData) {
    return env.workosLogoutRedirectUri
  }

  try {
    const workos = createWorkOsClient()
    const session = workos.userManagement.loadSealedSession({
      sessionData,
      cookiePassword: env.workosCookiePassword!,
    })

    return await session.getLogoutUrl({
      returnTo: env.workosLogoutRedirectUri,
    })
  } catch {
    return env.workosLogoutRedirectUri
  }
}
