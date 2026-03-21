import { Router } from 'express'

import { authRoutes } from './auth-routes'
import { integrationRoutes } from './integration-routes'
import { getRoot } from '../controllers/root-controller'
import { healthRoutes } from './health-routes'
import { settingsRoutes } from './settings-routes'

export const apiRoutes = Router()

apiRoutes.get('/', getRoot)
apiRoutes.use(authRoutes)
apiRoutes.use(integrationRoutes)
apiRoutes.use(healthRoutes)
apiRoutes.use(settingsRoutes)
