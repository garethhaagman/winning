import type { Request } from 'express'

import { env } from '../lib/env'
import { AppError } from '../lib/http'
import {
  decodeIntegrationState,
  encodeIntegrationState,
} from '../lib/oauth-state'
import { connectIntegration } from './integration-service'

function normalizeReturnTo(returnTo?: string | null) {
  if (!returnTo || !returnTo.startsWith('/')) {
    return '/'
  }

  return returnTo
}

export function getGitHubConnectUrl(input: {
  returnTo?: string | null
}) {
  if (!env.githubAppSlug) {
    throw new AppError(
      'github_not_configured',
      'GitHub integration is not configured',
      503
    )
  }

  const returnTo = normalizeReturnTo(input.returnTo)

  return `https://github.com/apps/${env.githubAppSlug}/installations/new?redirect_url=${encodeURIComponent(`${env.apiUrl}/api/integrations/github/callback?returnTo=${encodeURIComponent(returnTo)}`)}`
}

export async function connectGitHubFromCallback(input: {
  request: Request
  workosId: string
}) {
  const returnTo =
    typeof input.request.query.returnTo === 'string'
      ? normalizeReturnTo(input.request.query.returnTo)
      : '/'
  const installationId =
    typeof input.request.query.installation_id === 'string'
      ? input.request.query.installation_id
      : typeof input.request.query.installation_id === 'number'
        ? String(input.request.query.installation_id)
        : ''

  if (!installationId) {
    throw new AppError(
      'invalid_github_callback',
      'GitHub callback is missing required parameters',
      400
    )
  }

  await connectIntegration({
    workosId: input.workosId,
    provider: 'GITHUB',
    externalId: installationId,
    metadata: {
      setupAction:
        typeof input.request.query.setup_action === 'string'
          ? input.request.query.setup_action
          : null,
    },
  })

  return returnTo
}

export function getSlackConnectUrl(input: {
  workosId: string
  returnTo?: string | null
}) {
  if (!env.slackClientId || !env.slackRedirectUri) {
    throw new AppError(
      'slack_not_configured',
      'Slack integration is not configured',
      503
    )
  }

  const state = encodeIntegrationState({
    provider: 'slack',
    returnTo: normalizeReturnTo(input.returnTo),
    workosId: input.workosId,
  })

  const params = new URLSearchParams({
    client_id: env.slackClientId,
    scope: 'chat:write',
    redirect_uri: env.slackRedirectUri,
    state,
  })

  return `https://slack.com/oauth/v2/authorize?${params.toString()}`
}

export async function connectSlackFromCallback(request: Request) {
  if (!env.slackClientId || !env.slackClientSecret || !env.slackRedirectUri) {
    throw new AppError(
      'slack_not_configured',
      'Slack integration is not configured',
      503
    )
  }

  const stateParam =
    typeof request.query.state === 'string' ? request.query.state : ''
  const code = typeof request.query.code === 'string' ? request.query.code : ''

  if (!stateParam || !code) {
    throw new AppError(
      'invalid_slack_callback',
      'Slack callback is missing required parameters',
      400
    )
  }

  const state = decodeIntegrationState(stateParam)

  if (state.provider !== 'slack') {
    throw new AppError('invalid_state', 'Invalid Slack callback state', 400)
  }

  const response = await fetch('https://slack.com/api/oauth.v2.access', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: env.slackClientId,
      client_secret: env.slackClientSecret,
      code,
      redirect_uri: env.slackRedirectUri,
    }),
  })

  const payload = (await response.json()) as {
    ok?: boolean
    error?: string
    access_token?: string
    team?: { id?: string; name?: string }
    enterprise?: { id?: string; name?: string }
  }

  if (!response.ok || !payload.ok || !payload.access_token) {
    throw new AppError(
      'slack_oauth_failed',
      payload.error ?? 'Slack OAuth exchange failed',
      400
    )
  }

  await connectIntegration({
    workosId: state.workosId,
    provider: 'SLACK',
    externalId: payload.team?.id ?? payload.enterprise?.id ?? null,
    metadata: {
      teamId: payload.team?.id ?? null,
      teamName: payload.team?.name ?? null,
      enterpriseId: payload.enterprise?.id ?? null,
      enterpriseName: payload.enterprise?.name ?? null,
      botToken: payload.access_token,
    },
  })

  return state.returnTo
}
