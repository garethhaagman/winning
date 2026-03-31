import { randomUUID } from 'node:crypto'

import { Queue, Worker, type Job } from 'bullmq'

import { createRedisConnection, redis } from '../lib/redis'
import { logger } from '../lib/logger'
import { processStoredGitHubPullRequestWebhookEvent } from './github-pr-event-processor'

type GitHubPullRequestWebhookJobData = {
  eventId: string
  repositoryId: string
}

const GITHUB_PR_QUEUE_NAME = 'github-pr-events'
const GITHUB_PR_JOB_NAME = 'process-github-pr-webhook-event'
const GITHUB_REPOSITORY_LOCK_TTL_MS = 5 * 60 * 1000

const queueConnection = createRedisConnection()
const workerConnection = createRedisConnection({
  maxRetriesPerRequest: null,
})

const githubPullRequestQueue = new Queue<GitHubPullRequestWebhookJobData>(
  GITHUB_PR_QUEUE_NAME,
  {
    connection: queueConnection,
  }
)

function getRepositoryLockKey(repositoryId: string) {
  return `lock:github:repo:${repositoryId}`
}

async function withRepositoryLock<T>(
  repositoryId: string,
  handler: () => Promise<T>
) {
  const token = randomUUID()
  const lockKey = getRepositoryLockKey(repositoryId)
  const acquired = await redis.set(
    lockKey,
    token,
    'PX',
    GITHUB_REPOSITORY_LOCK_TTL_MS,
    'NX'
  )

  if (!acquired) {
    throw new Error(`repository_locked:${repositoryId}`)
  }

  try {
    return await handler()
  } finally {
    const currentToken = await redis.get(lockKey)

    if (currentToken === token) {
      await redis.del(lockKey)
    }
  }
}

export async function enqueueGitHubPullRequestWebhookEvent(
  data: GitHubPullRequestWebhookJobData
) {
  return githubPullRequestQueue.add(GITHUB_PR_JOB_NAME, data, {
    jobId: data.eventId,
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 1000,
    removeOnFail: false,
  })
}

async function processGitHubPullRequestWebhookJob(
  job: Job<GitHubPullRequestWebhookJobData>
) {
  return withRepositoryLock(job.data.repositoryId, () =>
    processStoredGitHubPullRequestWebhookEvent(job.data.eventId)
  )
}

export function startGitHubPullRequestWebhookWorker() {
  const worker = new Worker<GitHubPullRequestWebhookJobData>(
    GITHUB_PR_QUEUE_NAME,
    processGitHubPullRequestWebhookJob,
    {
      connection: workerConnection,
      concurrency: 5,
    }
  )

  worker.on('completed', (job) => {
    logger.info(
      {
        eventId: job.data.eventId,
        repositoryId: job.data.repositoryId,
      },
      'Processed GitHub pull request webhook job'
    )
  })

  worker.on('failed', (job, error) => {
    logger.error(
      {
        err: error,
        eventId: job?.data.eventId,
        repositoryId: job?.data.repositoryId,
      },
      'GitHub pull request webhook job failed'
    )
  })

  return worker
}
