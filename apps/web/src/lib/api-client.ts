import {
  ApiErrorEnvelopeSchema,
  ApiHealthResponseSchema,
  AuthSessionResponseSchema,
  CsrfTokenResponseSchema,
  GitHubPullRequestEventsResponseSchema,
  GitHubPullRequestAnalysesResponseSchema,
  GitHubRepositoriesResponseSchema,
  LogoutResponseSchema,
  OnboardingStatusResponseSchema,
  SlackChannelsResponseSchema,
  type AuthSession,
  type ApiHealth,
  type GitHubPullRequestEventSummary,
  type GitHubPullRequestAnalysis,
  type GitHubRepositorySummary,
  type OnboardingStatus,
  type SlackChannels,
  type UserRole,
} from '@winning/types'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

export class ApiClientError extends Error {
  code: string
  details?: unknown
  statusCode?: number

  constructor(
    code: string,
    message: string,
    options?: {
      details?: unknown
      statusCode?: number
    }
  ) {
    super(message)
    this.code = code
    this.details = options?.details
    this.statusCode = options?.statusCode
  }
}

export async function fetchApiHealth(): Promise<ApiHealth> {
  const response = await fetch(`${apiUrl}/api/health`)
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to reach API')
  }

  const parsed = ApiHealthResponseSchema.parse(body)

  return parsed.data
}

export async function fetchAuthSession(): Promise<AuthSession> {
  const response = await fetch(`${apiUrl}/api/auth/session`, {
    cache: 'no-store',
    credentials: 'include',
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to load auth session')
  }

  const parsed = AuthSessionResponseSchema.parse(body)

  return parsed.data
}

export async function fetchRecentGitHubPullRequestEvents(): Promise<
  GitHubPullRequestEventSummary[]
> {
  const response = await fetch(`${apiUrl}/api/integrations/github/events`, {
    cache: 'no-store',
    credentials: 'include',
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to load GitHub events')
  }

  const parsed = GitHubPullRequestEventsResponseSchema.parse(body)

  return parsed.data.events
}

export async function fetchRecentGitHubPullRequestAnalyses(): Promise<
  GitHubPullRequestAnalysis[]
> {
  const response = await fetch(`${apiUrl}/api/integrations/github/analyses`, {
    cache: 'no-store',
    credentials: 'include',
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to load GitHub pull request analyses')
  }

  const parsed = GitHubPullRequestAnalysesResponseSchema.parse(body)

  return parsed.data.analyses
}

export async function fetchLiveGitHubRepositories(): Promise<
  GitHubRepositorySummary[]
> {
  const response = await fetch(
    `${apiUrl}/api/integrations/github/live-repositories`,
    {
      cache: 'no-store',
      credentials: 'include',
    }
  )
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new ApiClientError(error.data.error.code, error.data.error.message, {
        details: error.data.error.details,
        statusCode: response.status,
      })
    }

    throw new Error('Unable to load GitHub repositories')
  }

  const parsed = GitHubRepositoriesResponseSchema.parse(body)

  return parsed.data.repositories
}

export async function logout(): Promise<string> {
  const csrfResponse = await fetch(`${apiUrl}/api/auth/csrf-token`, {
    credentials: 'include',
  })
  const csrfBody = await csrfResponse.json()

  if (!csrfResponse.ok) {
    throw new Error('Unable to create CSRF token')
  }

  const csrf = CsrfTokenResponseSchema.parse(csrfBody)

  const response = await fetch(`${apiUrl}/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': csrf.data.csrfToken,
    },
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to sign out')
  }

  const parsed = LogoutResponseSchema.parse(body)

  return parsed.data.logoutUrl
}

export async function updateRole(
  role: UserRole | null
): Promise<OnboardingStatus> {
  const csrfResponse = await fetch(`${apiUrl}/api/auth/csrf-token`, {
    credentials: 'include',
  })
  const csrfBody = await csrfResponse.json()

  if (!csrfResponse.ok) {
    throw new Error('Unable to create CSRF token')
  }

  const csrf = CsrfTokenResponseSchema.parse(csrfBody)

  const response = await fetch(`${apiUrl}/api/settings/role`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': csrf.data.csrfToken,
    },
    body: JSON.stringify({ role }),
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to update role')
  }

  const parsed = OnboardingStatusResponseSchema.parse(body)

  return parsed.data
}

export async function fetchSlackChannels(): Promise<SlackChannels> {
  const response = await fetch(`${apiUrl}/api/integrations/slack/channels`, {
    cache: 'no-store',
    credentials: 'include',
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to load Slack channels')
  }

  const parsed = SlackChannelsResponseSchema.parse(body)

  return parsed.data
}

export async function updateSlackChannel(channelId: string): Promise<string> {
  const csrfResponse = await fetch(`${apiUrl}/api/auth/csrf-token`, {
    credentials: 'include',
  })
  const csrfBody = await csrfResponse.json()

  if (!csrfResponse.ok) {
    throw new Error('Unable to create CSRF token')
  }

  const csrf = CsrfTokenResponseSchema.parse(csrfBody)

  const response = await fetch(`${apiUrl}/api/integrations/slack/channel`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': csrf.data.csrfToken,
    },
    body: JSON.stringify({ channelId }),
  })
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to update Slack channel')
  }

  const selectedChannelId =
    body && typeof body === 'object' && 'data' in body
      ? (body as { data?: { selectedChannelId?: string } }).data
          ?.selectedChannelId
      : ''

  return selectedChannelId ?? channelId
}

export function getLoginUrl(returnTo = '/') {
  return `${apiUrl}/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`
}

export function getSignUpUrl(returnTo = '/') {
  return `${apiUrl}/api/auth/signup?returnTo=${encodeURIComponent(returnTo)}`
}

export function getGitHubConnectUrl(returnTo = '/') {
  return `${apiUrl}/api/integrations/github/connect?returnTo=${encodeURIComponent(returnTo)}`
}

export function getSlackConnectUrl(returnTo = '/') {
  return `${apiUrl}/api/integrations/slack/connect?returnTo=${encodeURIComponent(returnTo)}`
}

export function getLinearConnectUrl(returnTo = '/') {
  return `${apiUrl}/api/integrations/linear/connect?returnTo=${encodeURIComponent(returnTo)}`
}
