import { Router } from 'express'

import {
  connectGitHubController,
  connectSlackController,
  githubCallbackController,
  slackCallbackController,
} from '../controllers/integration-controller'

export const integrationRoutes = Router()

integrationRoutes.get('/integrations/github/connect', connectGitHubController)
integrationRoutes.get(
  '/integrations/github/callback',
  githubCallbackController
)
integrationRoutes.get('/integrations/slack/connect', connectSlackController)
integrationRoutes.get('/integrations/slack/callback', slackCallbackController)
