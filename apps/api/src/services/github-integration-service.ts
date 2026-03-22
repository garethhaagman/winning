import { AppError } from '../lib/http'
import { findUserByWorkosId } from '../repositories/user-repository'
import {
  createGitHubPullRequestEvent,
  createGitHubPushEvent,
  findLatestGitHubInstallationByUserWorkosId,
  findGitHubRepositoryByExternalId,
  listGitHubRepositoriesByUserId,
  listRecentGitHubPullRequestEventsByUserId,
  markGitHubPushEventProcessed,
  markGitHubPullRequestEventProcessed,
  updateGitHubRepositoryLastMainProcessedSha,
  upsertGitHubInstallation,
  upsertGitHubRepository,
  findGitHubRepositoryByIdForUser,
} from '../repositories/github-repository'
import { getConnectedIntegrationByProvider } from './integration-service'
import {
  downloadGitHubRepositoryArchive,
  getGitHubInstallation,
  listGitHubInstallationRepositories,
} from './github-app-service'

type GitHubPushWebhookPayload = {
  installation?: {
    id?: number
  }
  repository?: {
    id?: number
  }
  ref?: string
  before?: string
  after?: string
  head_commit?: {
    timestamp?: string
  }
}

type GitHubPullRequestWebhookPayload = {
  repository?: {
    id?: number
  }
  action?: string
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

export async function syncGitHubInstallation(input: {
  githubInstallationId: string
  connectedByWorkosId: string
}) {
  const user = await findUserByWorkosId(input.connectedByWorkosId)

  if (!user) {
    throw new AppError('user_not_found', 'User not found in database', 404)
  }

  const installation = await getGitHubInstallation(input.githubInstallationId)
  const persistedInstallation = await upsertGitHubInstallation({
    githubInstallationId: input.githubInstallationId,
    connectedByUserId: user.id,
    accountLogin: installation.account?.login ?? null,
    accountType: installation.account?.type ?? null,
  })
  const repositories = await listGitHubInstallationRepositories(
    input.githubInstallationId
  )

  await Promise.all(
    repositories
      .filter(
        (repository) =>
          repository.id &&
          repository.name &&
          repository.full_name &&
          repository.owner?.login &&
          repository.default_branch
      )
      .map((repository) =>
        upsertGitHubRepository({
          installationId: persistedInstallation.id,
          githubRepositoryId: String(repository.id),
          owner: repository.owner!.login!,
          name: repository.name,
          fullName: repository.full_name,
          defaultBranch: repository.default_branch!,
        })
      )
  )

  return persistedInstallation
}

export async function listUserGitHubRepositories(userId: string) {
  return listGitHubRepositoriesByUserId(userId)
}

export async function listLiveUserGitHubRepositories(workosId: string) {
  const connectedIntegration = await getConnectedIntegrationByProvider({
    workosId,
    provider: 'GITHUB',
  })
  const installationId =
    connectedIntegration?.externalId ??
    (await findLatestGitHubInstallationByUserWorkosId(workosId))
      ?.githubInstallationId

  if (!installationId) {
    return []
  }

  await syncGitHubInstallation({
    githubInstallationId: installationId,
    connectedByWorkosId: workosId,
  })

  const repositories = await listGitHubInstallationRepositories(installationId)

  return repositories
    .filter(
      (repository) =>
        repository.id &&
        repository.name &&
        repository.full_name &&
        repository.default_branch
    )
    .map((repository) => ({
      githubRepositoryId: String(repository.id),
      name: repository.name,
      fullName: repository.full_name,
      defaultBranch: repository.default_branch ?? 'main',
    }))
    .sort((left, right) => left.fullName.localeCompare(right.fullName))
}

export async function listRecentUserGitHubPullRequestEvents(userId: string) {
  const events = await listRecentGitHubPullRequestEventsByUserId({
    userId,
  })

  return events.map((event) => ({
    id: event.id,
    deliveryId: event.deliveryId,
    repositoryFullName: event.repository.fullName,
    action: event.action,
    number: event.number,
    title: event.title,
    url: event.url,
    state: event.state,
    isMerged: event.isMerged,
    baseBranch: event.baseBranch,
    headBranch: event.headBranch,
    authorLogin: event.authorLogin ?? null,
    updatedAt: event.updatedAtGitHub?.toISOString() ?? null,
    processedAt: event.processedAt?.toISOString() ?? null,
  }))
}

export async function getUserGitHubRepositoryArchive(input: {
  repositoryId: string
  userId: string
  ref?: string | null
}) {
  const repository = await findGitHubRepositoryByIdForUser({
    id: input.repositoryId,
    userId: input.userId,
  })

  if (!repository) {
    throw new AppError('github_repository_not_found', 'Repository not found', 404)
  }

  const response = await downloadGitHubRepositoryArchive({
    installationId: repository.installation.githubInstallationId,
    owner: repository.owner,
    repo: repository.name,
    ref: input.ref,
  })

  return {
    repository,
    response,
  }
}

export async function processGitHubPushWebhook(input: {
  deliveryId: string
  event: string
  payload: GitHubPushWebhookPayload
}) {
  if (input.event !== 'push') {
    return {
      processed: false,
      reason: 'ignored_event',
    }
  }

  const repositoryId = input.payload.repository?.id

  if (!repositoryId) {
    throw new AppError(
      'github_webhook_invalid',
      'GitHub push payload is missing repository information',
      400
    )
  }

  const repository = await findGitHubRepositoryByExternalId(String(repositoryId))

  if (!repository) {
    return {
      processed: false,
      reason: 'repository_not_tracked',
    }
  }

  const pushEventResult = await createGitHubPushEvent({
    repositoryId: repository.id,
    deliveryId: input.deliveryId,
    ref: input.payload.ref ?? '',
    beforeSha: input.payload.before ?? '',
    afterSha: input.payload.after ?? '',
    pushedAt: input.payload.head_commit?.timestamp
      ? new Date(input.payload.head_commit.timestamp)
      : new Date(),
  })

  if (!pushEventResult.event || !pushEventResult.created) {
    return {
      processed: false,
      reason: 'duplicate_delivery',
    }
  }

  const pushEvent = pushEventResult.event

  if (
    pushEvent.ref === `refs/heads/${repository.defaultBranch}` &&
    pushEvent.afterSha &&
    pushEvent.afterSha !== repository.lastMainProcessedSha
  ) {
    await updateGitHubRepositoryLastMainProcessedSha({
      id: repository.id,
      sha: pushEvent.afterSha,
    })
    await markGitHubPushEventProcessed(pushEvent.id)

    return {
      processed: true,
      reason: 'default_branch_updated',
    }
  }

  return {
    processed: false,
    reason: 'non_default_branch_or_already_processed',
  }
}

export async function processGitHubPullRequestWebhook(input: {
  deliveryId: string
  event: string
  payload: GitHubPullRequestWebhookPayload
}) {
  if (input.event !== 'pull_request') {
    return {
      processed: false,
      reason: 'ignored_event',
    }
  }

  const repositoryId = input.payload.repository?.id
  const pullRequest = input.payload.pull_request

  if (!repositoryId || !pullRequest?.id || !pullRequest.number) {
    throw new AppError(
      'github_webhook_invalid',
      'GitHub pull request payload is missing required fields',
      400
    )
  }

  const repository = await findGitHubRepositoryByExternalId(String(repositoryId))

  if (!repository) {
    return {
      processed: false,
      reason: 'repository_not_tracked',
    }
  }

  const result = await createGitHubPullRequestEvent({
    repositoryId: repository.id,
    deliveryId: input.deliveryId,
    githubPullRequestId: String(pullRequest.id),
    action: input.payload.action ?? 'unknown',
    number: pullRequest.number,
    title: pullRequest.title ?? 'Untitled pull request',
    url: pullRequest.html_url ?? `https://github.com/${repository.fullName}/pull/${pullRequest.number}`,
    state: pullRequest.state ?? 'open',
    isMerged: pullRequest.merged ?? false,
    baseBranch: pullRequest.base?.ref ?? repository.defaultBranch,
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

  if (!result.event || !result.created) {
    return {
      processed: false,
      reason: 'duplicate_delivery',
    }
  }

  await markGitHubPullRequestEventProcessed(result.event.id)

  return {
    processed: true,
    reason: 'pull_request_recorded',
  }
}
