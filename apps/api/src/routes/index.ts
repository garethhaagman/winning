import { Router } from 'express'

import { getRoot } from '../controllers/root-controller'
import { healthRoutes } from './health-routes'

export const apiRoutes = Router()

apiRoutes.get('/', getRoot)
apiRoutes.use(healthRoutes)
