import type { Request } from 'express'

import { env } from '../lib/env'
import { AppError } from '../lib/http'
import {
  decodeIntegrationState,
  encodeIntegrationState,
} from '../lib/oauth-state'
import { syncGitHubInstallation } from './github-integration-service'
import { connectIntegration } from './integration-service'

const SLACK_BOT_SCOPES = ['chat:write', 'channels:read', 'groups:read']

function normalizeReturnTo(returnTo?: string | null) {
  if (!returnTo || !returnTo.startsWith('/')) {
    return '/'
  }

  return returnTo
}

export function getGitHubConnectUrl(input: {
  workosId: string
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
  const state = encodeIntegrationState({
    provider: 'github',
    returnTo,
    workosId: input.workosId,
  })

  return `https://github.com/apps/${env.githubAppSlug}/installations/new?state=${encodeURIComponent(state)}&redirect_url=${encodeURIComponent(`${env.apiUrl}/api/integrations/github/callback`)}`
}

export async function connectGitHubFromCallback(request: Request) {
  const stateParam =
    typeof request.query.state === 'string' ? request.query.state : ''
  const installationId =
    typeof request.query.installation_id === 'string'
      ? request.query.installation_id
      : typeof request.query.installation_id === 'number'
        ? String(request.query.installation_id)
        : ''

  if (!stateParam || !installationId) {
    throw new AppError(
      'invalid_github_callback',
      'GitHub callback is missing required parameters',
      400
    )
  }

  const state = decodeIntegrationState(stateParam)

  if (state.provider !== 'github') {
    throw new AppError('invalid_state', 'Invalid GitHub callback state', 400)
  }

  await connectIntegration({
    workosId: state.workosId,
    provider: 'GITHUB',
    externalId: installationId,
    metadata: {
      setupAction:
        typeof request.query.setup_action === 'string'
          ? request.query.setup_action
          : null,
    },
  })
  await syncGitHubInstallation({
    githubInstallationId: installationId,
    connectedByWorkosId: state.workosId,
  })

  return state.returnTo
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
    scope: SLACK_BOT_SCOPES.join(','),
    redirect_uri: env.slackRedirectUri,
    state,
  })

  return `https://slack.com/oauth/v2/authorize?${params.toString()}`
}

export function getLinearConnectUrl(input: {
  workosId: string
  returnTo?: string | null
}) {
  if (!env.linearClientId || !env.linearRedirectUri) {
    throw new AppError(
      'linear_not_configured',
      'Linear integration is not configured',
      503
    )
  }

  const state = encodeIntegrationState({
    provider: 'linear',
    returnTo: normalizeReturnTo(input.returnTo),
    workosId: input.workosId,
  })

  const params = new URLSearchParams({
    client_id: env.linearClientId,
    redirect_uri: env.linearRedirectUri,
    response_type: 'code',
    scope: 'read',
    state,
  })

  return `https://linear.app/oauth/authorize?${params.toString()}`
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
  const error =
    typeof request.query.error === 'string' ? request.query.error : ''

  if (error) {
    throw new AppError('slack_oauth_denied', error, 400)
  }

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

export async function connectLinearFromCallback(request: Request) {
  if (
    !env.linearClientId ||
    !env.linearClientSecret ||
    !env.linearRedirectUri
  ) {
    throw new AppError(
      'linear_not_configured',
      'Linear integration is not configured',
      503
    )
  }

  const stateParam =
    typeof request.query.state === 'string' ? request.query.state : ''
  const code = typeof request.query.code === 'string' ? request.query.code : ''

  if (!stateParam || !code) {
    throw new AppError(
      'invalid_linear_callback',
      'Linear callback is missing required parameters',
      400
    )
  }

  const state = decodeIntegrationState(stateParam)

  if (state.provider !== 'linear') {
    throw new AppError('invalid_state', 'Invalid Linear callback state', 400)
  }

  const tokenResponse = await fetch('https://api.linear.app/oauth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: env.linearClientId,
      client_secret: env.linearClientSecret,
      code,
      redirect_uri: env.linearRedirectUri,
      grant_type: 'authorization_code',
    }),
  })

  const tokenPayload = (await tokenResponse.json()) as {
    access_token?: string
    token_type?: string
    scope?: string
    error?: string
  }

  if (!tokenResponse.ok || !tokenPayload.access_token) {
    throw new AppError(
      'linear_oauth_failed',
      tokenPayload.error ?? 'Linear OAuth exchange failed',
      400
    )
  }

  const viewerResponse = await fetch('https://api.linear.app/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${tokenPayload.token_type ?? 'Bearer'} ${tokenPayload.access_token}`,
    },
    body: JSON.stringify({
      query: `
        query LegendaryLinearViewer {
          viewer {
            id
            name
            email
            organization {
              id
              name
              urlKey
            }
          }
        }
      `,
    }),
  })

  const viewerPayload = (await viewerResponse.json()) as {
    data?: {
      viewer?: {
        id?: string
        name?: string | null
        email?: string | null
        organization?: {
          id?: string
          name?: string | null
          urlKey?: string | null
        } | null
      }
    }
    errors?: Array<{ message?: string }>
  }

  if (!viewerResponse.ok || !viewerPayload.data?.viewer) {
    throw new AppError(
      'linear_profile_failed',
      viewerPayload.errors?.[0]?.message ??
        'Unable to load Linear workspace details',
      400
    )
  }

  const viewer = viewerPayload.data.viewer

  await connectIntegration({
    workosId: state.workosId,
    provider: 'LINEAR',
    externalId: viewer.organization?.id ?? viewer.id ?? null,
    metadata: {
      viewerId: viewer.id ?? null,
      viewerName: viewer.name ?? null,
      viewerEmail: viewer.email ?? null,
      organizationId: viewer.organization?.id ?? null,
      organizationName: viewer.organization?.name ?? null,
      organizationUrlKey: viewer.organization?.urlKey ?? null,
      accessToken: tokenPayload.access_token,
      scope: tokenPayload.scope ?? null,
    },
  })

  return state.returnTo
}
