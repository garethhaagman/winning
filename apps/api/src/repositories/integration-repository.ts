import { Prisma, type IntegrationProvider } from '@prisma/client'

import { prisma } from '../lib/prisma'

export async function listUserIntegrations(userId: string) {
  return prisma.userIntegration.findMany({
    where: { userId },
  })
}

export async function findUserIntegrationByProvider(input: {
  userId: string
  provider: IntegrationProvider
}) {
  return prisma.userIntegration.findUnique({
    where: {
      userId_provider: {
        userId: input.userId,
        provider: input.provider,
      },
    },
  })
}

export async function upsertUserIntegration(input: {
  userId: string
  provider: IntegrationProvider
  externalId?: string | null
  metadata?: Prisma.InputJsonValue | null
}) {
  return prisma.userIntegration.upsert({
    where: {
      userId_provider: {
        userId: input.userId,
        provider: input.provider,
      },
    },
    create: {
      userId: input.userId,
      provider: input.provider,
      externalId: input.externalId ?? null,
      metadata: input.metadata ?? undefined,
      connectedAt: new Date(),
    },
    update: {
      externalId: input.externalId ?? null,
      metadata: input.metadata ?? undefined,
      connectedAt: new Date(),
    },
  })
}

export async function deleteUserIntegrations(userId: string) {
  return prisma.userIntegration.deleteMany({
    where: { userId },
  })
}

export async function updateUserIntegrationMetadata(input: {
  userId: string
  provider: IntegrationProvider
  metadata: Prisma.InputJsonValue | null
}) {
  return prisma.userIntegration.update({
    where: {
      userId_provider: {
        userId: input.userId,
        provider: input.provider,
      },
    },
    data: {
      metadata: input.metadata ?? Prisma.JsonNull,
    },
  })
}
