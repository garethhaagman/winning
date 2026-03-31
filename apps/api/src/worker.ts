import { startGitHubPullRequestWebhookWorker } from './services/github-pr-event-queue'
import { logger } from './lib/logger'

const worker = startGitHubPullRequestWebhookWorker()

logger.info('GitHub pull request worker started')

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    logger.info({ signal }, 'Shutting down GitHub pull request worker')
    await worker.close()
    process.exit(0)
  })
}
