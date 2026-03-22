import type { OnboardingStatus } from '@winning/types'

import { AppError } from '../lib/http'
import { logger } from '../lib/logger'
import { disconnectAllIntegrationsForUser } from './integration-service'
import { getUserIntegrationStatusByWorkOsId } from './integration-service'
import {
  findUserByWorkosId,
  updateUserRole,
  upsertUserByWorkosId,
} from '../repositories/user-repository'

export async function syncUserOnLogin(user: {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
}) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || null

  const dbUser = await upsertUserByWorkosId({
    workosId: user.id,
    email: user.email,
    name,
  })

  logger.info({ workosId: user.id, userId: dbUser.id }, 'User synced on login')

  return dbUser
}

export async function getUserRole(
  workosId: string
): Promise<OnboardingStatus> {
  const user = await findUserByWorkosId(workosId)
  const integrations = await getUserIntegrationStatusByWorkOsId(workosId)

  if (!user) {
    return {
      role: null,
      integrations,
    }
  }

  return {
    role: user.role
      ? (user.role.toLowerCase() as 'sales' | 'engineering')
      : null,
    integrations,
  }
}

export async function changeRole(
  workosId: string,
  role: 'sales' | 'engineering' | null
): Promise<OnboardingStatus> {
  const user = await findUserByWorkosId(workosId)

  if (!user) {
    throw new AppError('user_not_found', 'User not found in database', 404)
  }

  const prismaRole = role ? (role.toUpperCase() as 'SALES' | 'ENGINEERING') : null
  const updated = await updateUserRole(workosId, prismaRole)

  if (role === null) {
    await disconnectAllIntegrationsForUser(workosId)
  }

  logger.info({ workosId, role }, 'User changed role')

  const integrations = await getUserIntegrationStatusByWorkOsId(workosId)

  return {
    role: updated.role
      ? (updated.role.toLowerCase() as 'sales' | 'engineering')
      : null,
    integrations,
  }
}
