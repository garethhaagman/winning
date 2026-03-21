import { Router } from 'express'

import { authRoutes } from './auth-routes'
import { getRoot } from '../controllers/root-controller'
import { healthRoutes } from './health-routes'
import { onboardingRoutes } from './onboarding-routes'
import { settingsRoutes } from './settings-routes'

export const apiRoutes = Router()

apiRoutes.get('/', getRoot)
apiRoutes.use(authRoutes)
apiRoutes.use(healthRoutes)
apiRoutes.use(onboardingRoutes)
apiRoutes.use(settingsRoutes)
