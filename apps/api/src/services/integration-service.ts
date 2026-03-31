import type { OnboardingStatus } from '@winning/types'
import { Prisma, type IntegrationProvider } from '@prisma/client'

import { AppError } from '../lib/http'
import { logger } from '../lib/logger'
import {
  deleteUserIntegrations,
  findUserIntegrationByProvider,
  listUserIntegrations,
  updateUserIntegrationMetadata,
  upsertUserIntegration,
} from '../repositories/integration-repository'
import { deleteGitHubInstallationsByUserId } from '../repositories/github-repository'
import { findUserByWorkosId } from '../repositories/user-repository'

function emptyIntegrations() {
  return {
    github: false,
    slack: false,
    linear: false,
  }
}

export async function getUserIntegrationStatusByWorkOsId(
  workosId: string
): Promise<OnboardingStatus['integrations']> {
  const user = await findUserByWorkosId(workosId)

  if (!user) {
    return emptyIntegrations()
  }

  const integrations = await listUserIntegrations(user.id)

  return {
    github: integrations.some((integration) => integration.provider === 'GITHUB'),
    slack: integrations.some((integration) => integration.provider === 'SLACK'),
    linear: integrations.some((integration) => integration.provider === 'LINEAR'),
  }
}

export async function connectIntegration(input: {
  workosId: string
  provider: IntegrationProvider
  externalId?: string | null
  metadata?: Prisma.InputJsonValue | null
}) {
  const user = await findUserByWorkosId(input.workosId)

  if (!user) {
    throw new AppError('user_not_found', 'User not found in database', 404)
  }

  const integration = await upsertUserIntegration({
    userId: user.id,
    provider: input.provider,
    externalId: input.externalId,
    metadata: input.metadata,
  })

  logger.info(
    {
      provider: input.provider,
      userId: user.id,
      workosId: input.workosId,
    },
    'User connected integration'
  )

  return integration
}

export async function disconnectAllIntegrationsForUser(workosId: string) {
  const user = await findUserByWorkosId(workosId)

  if (!user) {
    throw new AppError('user_not_found', 'User not found in database', 404)
  }

  await deleteUserIntegrations(user.id)
  await deleteGitHubInstallationsByUserId(user.id)

  logger.info(
    {
      userId: user.id,
      workosId,
    },
    'User disconnected all integrations'
  )
}

export async function getConnectedIntegrationByProvider(input: {
  workosId: string
  provider: IntegrationProvider
}) {
  const user = await findUserByWorkosId(input.workosId)

  if (!user) {
    throw new AppError('user_not_found', 'User not found in database', 404)
  }

  return findUserIntegrationByProvider({
    userId: user.id,
    provider: input.provider,
  })
}

export async function updateIntegrationMetadataByProvider(input: {
  workosId: string
  provider: IntegrationProvider
  metadata: Prisma.InputJsonValue | null
}) {
  const user = await findUserByWorkosId(input.workosId)

  if (!user) {
    throw new AppError('user_not_found', 'User not found in database', 404)
  }

  return updateUserIntegrationMetadata({
    userId: user.id,
    provider: input.provider,
    metadata: input.metadata,
  })
}
