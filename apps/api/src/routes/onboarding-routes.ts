import { Router } from 'express'

import {
  completeOnboardingController,
  getOnboardingStatusController,
} from '../controllers/onboarding-controller'
import { doubleCsrfProtection } from '../lib/workos'

export const onboardingRoutes = Router()

onboardingRoutes.get('/onboarding/status', getOnboardingStatusController)
onboardingRoutes.post(
  '/onboarding/complete',
  doubleCsrfProtection,
  completeOnboardingController
)
