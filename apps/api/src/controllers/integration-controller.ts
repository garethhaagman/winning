import type { Request, Response } from 'express'

import { UpdateSlackChannelRequestSchema, type SlackChannel } from '@winning/types'

import { env } from '../lib/env'
import { AppError, successResponse } from '../lib/http'
import { doubleCsrfProtection } from '../lib/workos'
import { getAuthSession } from '../services/auth-service'
import {
  getUserGitHubRepositoryArchive,
  listLiveUserGitHubRepositories,
  listRecentUserGitHubPullRequestAnalyses,
  listRecentUserGitHubPullRequestEvents,
  listUserGitHubRepositories,
  processGitHubPullRequestWebhook,
  processGitHubPushWebhook,
} from '../services/github-integration-service'
import { verifyGitHubWebhookSignature } from '../services/github-app-service'
import { listSlackChannels, setSelectedSlackChannel } from '../services/slack-service'
import {
  connectLinearFromCallback,
  connectGitHubFromCallback,
  connectSlackFromCallback,
  getLinearConnectUrl,
  getGitHubConnectUrl,
  getSlackConnectUrl,
} from '../services/oauth-integration-service'
import type { listGitHubRepositoriesByUserId } from '../repositories/github-repository'

type ListedGitHubRepository = Awaited<
  ReturnType<typeof listGitHubRepositoriesByUserId>
>[number]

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
  const user = await requireAuthenticatedWorkOsUser(request)
  const returnTo =
    typeof request.query.returnTo === 'string' ? request.query.returnTo : '/'

  response.redirect(
    getGitHubConnectUrl({
      workosId: user.id,
      returnTo,
    })
  )
}

export async function githubCallbackController(
  request: Request,
  response: Response
) {
  const returnTo = await connectGitHubFromCallback(request)

  response.redirect(`${env.appUrl}${returnTo}`)
}

export async function listGitHubRepositoriesController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const repositories = await listUserGitHubRepositories(user.id)

  response.json(
    successResponse({
      repositories: repositories.map((repository: ListedGitHubRepository) => ({
        id: repository.id,
        githubRepositoryId: repository.githubRepositoryId,
        owner: repository.owner,
        name: repository.name,
        fullName: repository.fullName,
        defaultBranch: repository.defaultBranch,
        lastMainProcessedSha: repository.lastMainProcessedSha,
      })),
    })
  )
}

export async function listLiveGitHubRepositoriesController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const repositories = await listLiveUserGitHubRepositories(user.id)

  response.json(successResponse({ repositories }))
}

export async function listRecentGitHubPullRequestEventsController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const events = await listRecentUserGitHubPullRequestEvents(user.id)

  response.json(successResponse({ events }))
}

export async function listRecentGitHubPullRequestAnalysesController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const analyses = await listRecentUserGitHubPullRequestAnalyses(user.id)

  response.json(successResponse({ analyses }))
}

export async function downloadGitHubRepositoryArchiveController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const repositoryId =
    typeof request.params.repositoryId === 'string'
      ? request.params.repositoryId
      : ''

  if (!repositoryId) {
    throw new AppError(
      'github_repository_not_found',
      'Repository not found',
      404
    )
  }
  const ref =
    typeof request.query.ref === 'string' && request.query.ref.length > 0
      ? request.query.ref
      : null
  const { repository, response: archiveResponse } =
    await getUserGitHubRepositoryArchive({
      repositoryId,
      userId: user.id,
      ref,
    })

  response.setHeader('Content-Type', 'application/zip')
  response.setHeader(
    'Content-Disposition',
    `attachment; filename="${repository.owner}-${repository.name}-${ref ?? repository.defaultBranch}.zip"`
  )

  const arrayBuffer = await archiveResponse.arrayBuffer()

  response.send(Buffer.from(arrayBuffer))
}

export async function githubWebhookController(
  request: Request,
  response: Response
) {
  const payload = Buffer.isBuffer(request.body)
    ? request.body
    : Buffer.from(JSON.stringify(request.body ?? {}))
  const signatureHeader = request.header('X-Hub-Signature-256')
  const deliveryId = request.header('X-GitHub-Delivery')
  const event = request.header('X-GitHub-Event')

  if (!deliveryId || !event) {
    throw new AppError(
      'github_webhook_invalid',
      'GitHub webhook is missing required headers',
      400
    )
  }

  if (
    !verifyGitHubWebhookSignature({
      payload,
      signature: signatureHeader,
    })
  ) {
    throw new AppError(
      'github_webhook_invalid_signature',
      'GitHub webhook signature is invalid',
      401
    )
  }

  const parsedPayload = JSON.parse(payload.toString('utf8')) as Record<
    string,
    unknown
  >
  const result =
    event === 'pull_request'
      ? await processGitHubPullRequestWebhook({
          deliveryId,
          event,
          payload: parsedPayload,
        })
      : await processGitHubPushWebhook({
          deliveryId,
          event,
          payload: parsedPayload,
        })

  response.json(successResponse(result))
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

export async function listSlackChannelsController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const channels = await listSlackChannels(user.id)

  response.json(
    successResponse({
      channels: channels.channels.map((channel: SlackChannel) => ({
        id: channel.id,
        name: channel.name,
      })),
      selectedChannelId: channels.selectedChannelId,
    })
  )
}

export const updateSlackChannelMiddleware = [doubleCsrfProtection]

export async function updateSlackChannelController(
  request: Request,
  response: Response
) {
  const user = await requireAuthenticatedWorkOsUser(request)
  const body = UpdateSlackChannelRequestSchema.parse(request.body)

  await setSelectedSlackChannel({
    workosId: user.id,
    channelId: body.channelId,
  })

  response.json(successResponse({ selectedChannelId: body.channelId }))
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
