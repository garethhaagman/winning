import { createHmac, timingSafeEqual } from 'node:crypto'

import { env } from './env'
import { AppError } from './http'

type IntegrationState = {
  provider: 'github' | 'slack' | 'linear'
  returnTo: string
  workosId: string
}

function base64UrlEncode(value: string) {
  return Buffer.from(value, 'utf8').toString('base64url')
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8')
}

function sign(value: string) {
  return createHmac('sha256', env.csrfSecret).update(value).digest('base64url')
}

export function encodeIntegrationState(state: IntegrationState) {
  const payload = base64UrlEncode(JSON.stringify(state))
  const signature = sign(payload)

  return `${payload}.${signature}`
}

export function decodeIntegrationState(raw: string): IntegrationState {
  const [payload, signature] = raw.split('.')

  if (!payload || !signature) {
    throw new AppError('invalid_state', 'Invalid integration state', 400)
  }

  const expected = sign(payload)
  const isValid = timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected)
  )

  if (!isValid) {
    throw new AppError('invalid_state', 'Invalid integration state', 400)
  }

  return JSON.parse(base64UrlDecode(payload)) as IntegrationState
}
