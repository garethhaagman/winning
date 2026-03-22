import { Router } from 'express'

import {
  connectLinearController,
  connectGitHubController,
  connectSlackController,
  downloadGitHubRepositoryArchiveController,
  githubWebhookController,
  githubCallbackController,
  linearCallbackController,
  listLiveGitHubRepositoriesController,
  listRecentGitHubPullRequestEventsController,
  listGitHubRepositoriesController,
  slackCallbackController,
} from '../controllers/integration-controller'

export const integrationRoutes = Router()

integrationRoutes.get('/integrations/github/connect', connectGitHubController)
integrationRoutes.get(
  '/integrations/github/callback',
  githubCallbackController
)
integrationRoutes.get(
  '/integrations/github/repositories',
  listGitHubRepositoriesController
)
integrationRoutes.get(
  '/integrations/github/live-repositories',
  listLiveGitHubRepositoriesController
)
integrationRoutes.get(
  '/integrations/github/events',
  listRecentGitHubPullRequestEventsController
)
integrationRoutes.get(
  '/integrations/github/repositories/:repositoryId/archive',
  downloadGitHubRepositoryArchiveController
)
integrationRoutes.post('/integrations/github/webhook', githubWebhookController)
integrationRoutes.get('/integrations/slack/connect', connectSlackController)
integrationRoutes.get('/integrations/slack/callback', slackCallbackController)
integrationRoutes.get('/integrations/linear/connect', connectLinearController)
integrationRoutes.get(
  '/integrations/linear/callback',
  linearCallbackController
)
