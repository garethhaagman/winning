import { Router } from 'express'

import {
  callbackController,
  getAuthSessionController,
  getCsrfTokenController,
  loginController,
  logoutController,
  signUpController,
} from '../controllers/auth-controller'
import { doubleCsrfProtection } from '../lib/workos'

export const authRoutes = Router()

authRoutes.get('/auth/session', getAuthSessionController)
authRoutes.get('/auth/csrf-token', getCsrfTokenController)
authRoutes.get('/auth/login', loginController)
authRoutes.get('/auth/signup', signUpController)
authRoutes.get('/auth/callback', callbackController)
authRoutes.post('/auth/logout', doubleCsrfProtection, logoutController)
