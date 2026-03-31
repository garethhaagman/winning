import { AppError } from '../lib/http'
import { logger } from '../lib/logger'
import {
  createGitHubPullRequestEvent,
  findGitHubPullRequestWebhookEventById,
  markGitHubPullRequestEventProcessed,
  markGitHubPullRequestWebhookEventFailed,
  markGitHubPullRequestWebhookEventProcessed,
  markGitHubPullRequestWebhookEventProcessing,
  upsertGitHubPullRequestAnalysis,
} from '../repositories/github-repository'
import { getGitHubPullRequestContext } from './github-app-service'
import { classifyPullRequest } from './pull-request-classification-service'
import { sendSlackPullRequestSummary } from './slack-service'

type GitHubPullRequestWebhookPayload = {
  pull_request?: {
    id?: number
    number?: number
    title?: string
    html_url?: string
    state?: string
    merged?: boolean
    created_at?: string
    updated_at?: string
    closed_at?: string | null
    merged_at?: string | null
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
}

function shouldAnalyzePullRequestEvent(action: string, isMerged: boolean) {
  return (
    action === 'opened' ||
    action === 'reopened' ||
    action === 'ready_for_review' ||
    (action === 'closed' && isMerged)
  )
}

function getErrorCode(error: unknown) {
  return error instanceof AppError
    ? error.code
    : 'github_pull_request_processing_failed'
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unknown error'
}

export async function processStoredGitHubPullRequestWebhookEvent(eventId: string) {
  const storedEvent = await findGitHubPullRequestWebhookEventById(eventId)

  if (!storedEvent) {
    throw new AppError(
      'github_pull_request_webhook_event_not_found',
      'GitHub pull request webhook event not found',
      404
    )
  }

  if (storedEvent.status === 'PROCESSED') {
    return {
      processed: false,
      reason: 'already_processed',
    }
  }

  await markGitHubPullRequestWebhookEventProcessing(storedEvent.id)

  const payload = storedEvent.payload as GitHubPullRequestWebhookPayload
  const pullRequest = payload.pull_request

  if (!pullRequest?.id || !pullRequest.number) {
    const error = new AppError(
      'github_webhook_invalid',
      'Stored GitHub pull request payload is missing required fields',
      400
    )

    await markGitHubPullRequestWebhookEventFailed({
      id: storedEvent.id,
      code: error.code,
      message: error.message,
    })

    throw error
  }

  try {
    const result = await createGitHubPullRequestEvent({
      repositoryId: storedEvent.repository.id,
      deliveryId: storedEvent.deliveryId,
      githubPullRequestId: String(pullRequest.id),
      action: storedEvent.action,
      number: pullRequest.number,
      title: pullRequest.title ?? 'Untitled pull request',
      url:
        pullRequest.html_url ??
        `https://github.com/${storedEvent.repository.fullName}/pull/${pullRequest.number}`,
      state: pullRequest.state ?? 'open',
      isMerged: pullRequest.merged ?? false,
      baseBranch: pullRequest.base?.ref ?? storedEvent.repository.defaultBranch,
      headBranch: pullRequest.head?.ref ?? '',
      authorLogin: pullRequest.user?.login ?? null,
      createdAtGitHub: pullRequest.created_at
        ? new Date(pullRequest.created_at)
        : null,
      updatedAtGitHub: pullRequest.updated_at
        ? new Date(pullRequest.updated_at)
        : null,
      closedAtGitHub: pullRequest.closed_at
        ? new Date(pullRequest.closed_at)
        : null,
      mergedAtGitHub: pullRequest.merged_at
        ? new Date(pullRequest.merged_at)
        : null,
    })

    if (!result.event) {
      throw new AppError(
        'github_pull_request_event_not_persisted',
        'GitHub pull request event could not be persisted',
        500
      )
    }

    if (shouldAnalyzePullRequestEvent(result.event.action, result.event.isMerged)) {
      const context = await getGitHubPullRequestContext({
        installationId: storedEvent.repository.installation.githubInstallationId,
        owner: storedEvent.repository.owner,
        repo: storedEvent.repository.name,
        number: pullRequest.number,
      })
      const classification = await classifyPullRequest({
        repositoryFullName: storedEvent.repository.fullName,
        number: pullRequest.number,
        title: context.pullRequest.title,
        body: context.pullRequest.body ?? null,
        authorLogin: context.pullRequest.user?.login ?? null,
        baseBranch:
          context.pullRequest.base?.ref ?? storedEvent.repository.defaultBranch,
        headBranch: context.pullRequest.head?.ref ?? '',
        files: context.files.map((file) => ({
          filename: file.filename,
          status: file.status,
          additions: file.additions,
          deletions: file.deletions,
          changes: file.changes,
        })),
        commitMessages: context.commits
          .map((commit) => commit.commit?.message ?? '')
          .filter((message) => message.length > 0),
      })

      await upsertGitHubPullRequestAnalysis({
        githubPullRequestId: String(pullRequest.id),
        repositoryId: storedEvent.repository.id,
        sourceEventId: result.event.id,
        category: classification.category,
        title: classification.title,
        summary: classification.summary,
        customerImpact: classification.customerImpact,
        confidence: classification.confidence,
        evidence: classification.evidence,
        modelProvider: classification.modelProvider,
        modelName: classification.modelName,
      })

      if (
        result.event.action === 'closed' &&
        result.event.isMerged &&
        storedEvent.repository.installation.connectedByUser?.workosId
      ) {
        await sendSlackPullRequestSummary({
          workosId: storedEvent.repository.installation.connectedByUser.workosId,
          category: classification.category,
          title: classification.title,
          summary: classification.summary,
          customerImpact: classification.customerImpact,
          repositoryFullName: storedEvent.repository.fullName,
          pullRequestUrl:
            pullRequest.html_url ??
            `https://github.com/${storedEvent.repository.fullName}/pull/${pullRequest.number}`,
        })
      }
    }

    await markGitHubPullRequestEventProcessed(result.event.id)
    await markGitHubPullRequestWebhookEventProcessed(storedEvent.id)

    return {
      processed: true,
      reason: 'pull_request_processed',
    }
  } catch (error) {
    await markGitHubPullRequestWebhookEventFailed({
      id: storedEvent.id,
      code: getErrorCode(error),
      message: getErrorMessage(error),
    })

    logger.error(
      {
        err: error,
        deliveryId: storedEvent.deliveryId,
        eventId: storedEvent.id,
        repositoryFullName: storedEvent.repository.fullName,
      },
      'Failed to process stored GitHub pull request webhook event'
    )

    throw error
  }
}
