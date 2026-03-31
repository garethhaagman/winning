import { createHmac, createPrivateKey, createSign } from 'node:crypto'

import { env } from '../lib/env'
import { AppError } from '../lib/http'
import { logger } from '../lib/logger'

type GitHubInstallationResponse = {
  id: number
  account?: {
    login?: string
    type?: string
  }
}

type GitHubRepositoryResponse = {
  id: number
  name: string
  full_name: string
  default_branch?: string
  owner?: {
    login?: string
  }
}

type GitHubPullRequestResponse = {
  id: number
  number: number
  title: string
  body?: string | null
  html_url: string
  state: string
  merged?: boolean
  user?: {
    login?: string
  }
  base?: {
    ref?: string
  }
  head?: {
    ref?: string
  }
}

type GitHubPullRequestFileResponse = {
  filename: string
  status: string
  additions: number
  deletions: number
  changes: number
}

type GitHubPullRequestCommitResponse = {
  commit?: {
    message?: string
  }
}

type GitHubErrorResponse = {
  message?: string
  documentation_url?: string
}

function base64UrlEncode(value: string) {
  return Buffer.from(value)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function requireGitHubAppConfig() {
  if (!env.githubAppId || !env.githubAppPrivateKey) {
    throw new AppError(
      'github_not_configured',
      'GitHub App credentials are not configured',
      503
    )
  }
}

function buildGitHubAppJwt() {
  requireGitHubAppConfig()
  const privateKey = env.githubAppPrivateKey

  if (!privateKey) {
    throw new AppError(
      'github_not_configured',
      'GitHub App private key is not configured',
      503
    )
  }

  const now = Math.floor(Date.now() / 1000)
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const payload = base64UrlEncode(
    JSON.stringify({
      iat: now - 60,
      exp: now + 600,
      iss: env.githubAppId,
    })
  )
  const unsignedToken = `${header}.${payload}`
  const signer = createSign('RSA-SHA256')

  signer.update(unsignedToken)
  signer.end()

  const signature = signer
    .sign(createPrivateKey(privateKey))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')

  return `${unsignedToken}.${signature}`
}

async function githubRequest<T>(
  path: string,
  init: RequestInit & { token: string }
): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${init.token}`,
      'User-Agent': 'winning-github-app',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.headers ?? {}),
    },
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | GitHubErrorResponse
      | null
    const details = {
      path,
      upstreamStatus: response.status,
      upstreamMessage: payload?.message ?? null,
      upstreamDocumentationUrl: payload?.documentation_url ?? null,
    }

    logger.error(details, 'GitHub API request failed')

    if (
      response.status === 404 &&
      path.startsWith('/app/installations/')
    ) {
      throw new AppError(
        'github_installation_not_found',
        'The connected GitHub installation was not found',
        404,
        details
      )
    }

    if (response.status === 401) {
      throw new AppError(
        'github_app_auth_failed',
        'GitHub App authentication failed',
        502,
        details
      )
    }

    if (response.status === 403) {
      throw new AppError(
        'github_api_forbidden',
        'GitHub denied the request for this installation',
        403,
        details
      )
    }

    throw new AppError(
      'github_api_error',
      `GitHub API request failed with status ${response.status}`,
      502,
      details
    )
  }

  return (await response.json()) as T
}

export async function getGitHubInstallation(
  installationId: string
): Promise<GitHubInstallationResponse> {
  const appToken = buildGitHubAppJwt()

  return githubRequest<GitHubInstallationResponse>(
    `/app/installations/${installationId}`,
    {
      method: 'GET',
      token: appToken,
    }
  )
}

export async function createGitHubInstallationAccessToken(
  installationId: string
) {
  const appToken = buildGitHubAppJwt()
  const payload = await githubRequest<{ token: string }>(
    `/app/installations/${installationId}/access_tokens`,
    {
      method: 'POST',
      token: appToken,
    }
  )

  return payload.token
}

export async function listGitHubInstallationRepositories(installationId: string) {
  const token = await createGitHubInstallationAccessToken(installationId)
  const payload = await githubRequest<{
    repositories?: GitHubRepositoryResponse[]
  }>('/installation/repositories', {
    method: 'GET',
    token,
  })

  return payload.repositories ?? []
}

export async function downloadGitHubRepositoryArchive(input: {
  installationId: string
  owner: string
  repo: string
  ref?: string | null
}) {
  const token = await createGitHubInstallationAccessToken(input.installationId)
  const refQuery = input.ref ? `?ref=${encodeURIComponent(input.ref)}` : ''
  const response = await fetch(
    `https://api.github.com/repos/${input.owner}/${input.repo}/zipball${refQuery}`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'winning-github-app',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      redirect: 'follow',
    }
  )

  if (!response.ok || !response.body) {
    throw new AppError(
      'github_archive_failed',
      'Failed to download repository archive from GitHub',
      502
    )
  }

  return response
}

export async function getGitHubPullRequestContext(input: {
  installationId: string
  owner: string
  repo: string
  number: number
}) {
  const token = await createGitHubInstallationAccessToken(input.installationId)
  const [pullRequest, files, commits] = await Promise.all([
    githubRequest<GitHubPullRequestResponse>(
      `/repos/${input.owner}/${input.repo}/pulls/${input.number}`,
      {
        method: 'GET',
        token,
      }
    ),
    githubRequest<GitHubPullRequestFileResponse[]>(
      `/repos/${input.owner}/${input.repo}/pulls/${input.number}/files`,
      {
        method: 'GET',
        token,
      }
    ),
    githubRequest<GitHubPullRequestCommitResponse[]>(
      `/repos/${input.owner}/${input.repo}/pulls/${input.number}/commits`,
      {
        method: 'GET',
        token,
      }
    ),
  ])

  return {
    pullRequest,
    files,
    commits,
  }
}

export function verifyGitHubWebhookSignature(input: {
  payload: Buffer
  signature?: string
}) {
  if (!env.githubWebhookSecret) {
    throw new AppError(
      'github_not_configured',
      'GitHub webhook secret is not configured',
      503
    )
  }

  if (!input.signature) {
    return false
  }

  const expected = `sha256=${createHmac('sha256', env.githubWebhookSecret)
    .update(input.payload)
    .digest('hex')}`

  return expected === input.signature
}
