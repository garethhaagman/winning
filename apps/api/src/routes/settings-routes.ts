import { Router } from 'express'

import { updateRoleController } from '../controllers/settings-controller'
import { doubleCsrfProtection } from '../lib/workos'

export const settingsRoutes = Router()

settingsRoutes.patch(
  '/settings/role',
  doubleCsrfProtection,
  updateRoleController
)
