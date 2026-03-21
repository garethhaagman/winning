import { WorkOS } from '@workos-inc/node'
import { doubleCsrf } from 'csrf-csrf'

import { env } from './env'

export const authSessionCookieName = 'wos-session'

export const authCookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: env.nodeEnv === 'production' ? ('none' as const) : ('lax' as const),
  secure: env.nodeEnv === 'production',
}

export function isWorkOsConfigured() {
  return Boolean(
    env.workosApiKey && env.workosClientId && env.workosCookiePassword
  )
}

export function createWorkOsClient() {
  if (!env.workosApiKey || !env.workosClientId) {
    throw new Error('WorkOS is not configured')
  }

  return new WorkOS(env.workosApiKey, {
    clientId: env.workosClientId,
  })
}

export const {
  generateCsrfToken,
  doubleCsrfProtection,
  invalidCsrfTokenError,
} = doubleCsrf({
  getSecret: () => env.csrfSecret,
  getSessionIdentifier: (request) =>
    request.cookies[authSessionCookieName] ?? 'anonymous-session',
  cookieName: 'winning-csrf-token',
  cookieOptions: {
    sameSite: env.nodeEnv === 'production' ? ('none' as const) : ('lax' as const),
    path: '/',
    secure: env.nodeEnv === 'production',
  },
})
