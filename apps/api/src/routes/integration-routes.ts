import { Router } from 'express'

import {
  connectLinearController,
  connectGitHubController,
  connectSlackController,
  githubCallbackController,
  linearCallbackController,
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
integrationRoutes.get('/integrations/linear/connect', connectLinearController)
integrationRoutes.get(
  '/integrations/linear/callback',
  linearCallbackController
)
