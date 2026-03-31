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
  listRecentGitHubPullRequestAnalysesController,
  listRecentGitHubPullRequestEventsController,
  listGitHubRepositoriesController,
  listSlackChannelsController,
  slackCallbackController,
  updateSlackChannelController,
  updateSlackChannelMiddleware,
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
  '/integrations/github/analyses',
  listRecentGitHubPullRequestAnalysesController
)
integrationRoutes.get(
  '/integrations/github/repositories/:repositoryId/archive',
  downloadGitHubRepositoryArchiveController
)
integrationRoutes.post('/integrations/github/webhook', githubWebhookController)
integrationRoutes.get('/integrations/slack/connect', connectSlackController)
integrationRoutes.get('/integrations/slack/callback', slackCallbackController)
integrationRoutes.get('/integrations/slack/channels', listSlackChannelsController)
integrationRoutes.patch(
  '/integrations/slack/channel',
  ...updateSlackChannelMiddleware,
  updateSlackChannelController
)
integrationRoutes.get('/integrations/linear/connect', connectLinearController)
integrationRoutes.get(
  '/integrations/linear/callback',
  linearCallbackController
)
