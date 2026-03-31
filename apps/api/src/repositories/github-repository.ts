import { Prisma } from '@prisma/client'

import { prisma } from '../lib/prisma'

export async function upsertGitHubInstallation(input: {
  githubInstallationId: string
  connectedByUserId?: string | null
  accountLogin?: string | null
  accountType?: string | null
}) {
  return prisma.gitHubInstallation.upsert({
    where: {
      githubInstallationId: input.githubInstallationId,
    },
    create: {
      githubInstallationId: input.githubInstallationId,
      connectedByUserId: input.connectedByUserId ?? null,
      accountLogin: input.accountLogin ?? null,
      accountType: input.accountType ?? null,
    },
    update: {
      connectedByUserId: input.connectedByUserId ?? null,
      accountLogin: input.accountLogin ?? null,
      accountType: input.accountType ?? null,
    },
  })
}

export async function deleteGitHubInstallationsByUserId(userId: string) {
  return prisma.gitHubInstallation.deleteMany({
    where: {
      connectedByUserId: userId,
    },
  })
}

export async function findGitHubInstallationByExternalId(
  githubInstallationId: string
) {
  return prisma.gitHubInstallation.findUnique({
    where: {
      githubInstallationId,
    },
  })
}

export async function findLatestGitHubInstallationByUserWorkosId(
  workosId: string
) {
  return prisma.gitHubInstallation.findFirst({
    where: {
      connectedByUser: {
        workosId,
      },
    },
    orderBy: {
      updatedAt: 'desc',
    },
  })
}

export async function listGitHubRepositoriesByUserId(userId: string) {
  return prisma.gitHubRepository.findMany({
    where: {
      installation: {
        connectedByUser: {
          workosId: userId,
        },
      },
    },
    orderBy: {
      fullName: 'asc',
    },
  })
}

export async function listRecentGitHubPullRequestEventsByUserId(input: {
  userId: string
  limit?: number
}) {
  try {
    return await prisma.gitHubPullRequestEvent.findMany({
      where: {
        repository: {
          installation: {
            connectedByUser: {
              workosId: input.userId,
            },
          },
        },
      },
      include: {
        repository: true,
      },
      orderBy: {
        updatedAtGitHub: 'desc',
      },
      take: input.limit ?? 10,
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2021'
    ) {
      return []
    }

    throw error
  }
}

export async function listRecentGitHubPullRequestAnalysesByUserId(input: {
  userId: string
  limit?: number
}) {
  try {
    return await prisma.gitHubPullRequestAnalysis.findMany({
      where: {
        repository: {
          installation: {
            connectedByUser: {
              workosId: input.userId,
            },
          },
        },
      },
      include: {
        repository: true,
      },
      orderBy: {
        analyzedAt: 'desc',
      },
      take: input.limit ?? 20,
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2021'
    ) {
      return []
    }

    throw error
  }
}

export async function findGitHubRepositoryByIdForUser(input: {
  id: string
  userId: string
}) {
  return prisma.gitHubRepository.findFirst({
    where: {
      id: input.id,
      installation: {
        connectedByUser: {
          workosId: input.userId,
        },
      },
    },
    include: {
      installation: true,
    },
  })
}

export async function findGitHubRepositoryByExternalId(
  githubRepositoryId: string
) {
  return prisma.gitHubRepository.findUnique({
    where: {
      githubRepositoryId,
    },
    include: {
      installation: {
        include: {
          connectedByUser: true,
        },
      },
    },
  })
}

export async function upsertGitHubRepository(input: {
  installationId: string
  githubRepositoryId: string
  owner: string
  name: string
  fullName: string
  defaultBranch: string
}) {
  return prisma.gitHubRepository.upsert({
    where: {
      githubRepositoryId: input.githubRepositoryId,
    },
    create: input,
    update: {
      installationId: input.installationId,
      owner: input.owner,
      name: input.name,
      fullName: input.fullName,
      defaultBranch: input.defaultBranch,
    },
  })
}

export async function createGitHubPushEvent(input: {
  repositoryId: string
  deliveryId: string
  ref: string
  beforeSha: string
  afterSha: string
  pushedAt: Date
}) {
  try {
    const event = await prisma.gitHubPushEvent.create({
      data: input,
    })

    return {
      event,
      created: true,
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const event = await prisma.gitHubPushEvent.findUnique({
        where: {
          deliveryId: input.deliveryId,
        },
      })

      return {
        event,
        created: false,
      }
    }

    throw error
  }
}

export async function createGitHubPullRequestEvent(input: {
  repositoryId: string
  deliveryId: string
  githubPullRequestId: string
  action: string
  number: number
  title: string
  url: string
  state: string
  isMerged: boolean
  baseBranch: string
  headBranch: string
  authorLogin?: string | null
  createdAtGitHub?: Date | null
  updatedAtGitHub?: Date | null
  closedAtGitHub?: Date | null
  mergedAtGitHub?: Date | null
}) {
  try {
    const event = await prisma.gitHubPullRequestEvent.create({
      data: input,
    })

    return {
      event,
      created: true,
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const event = await prisma.gitHubPullRequestEvent.findUnique({
        where: {
          deliveryId: input.deliveryId,
        },
      })

      return {
        event,
        created: false,
      }
    }

    throw error
  }
}

export async function createGitHubPullRequestWebhookEvent(input: {
  repositoryId: string
  deliveryId: string
  githubRepositoryId: string
  githubPullRequestId: string
  action: string
  payload: Prisma.InputJsonValue
}) {
  try {
    const event = await prisma.gitHubPullRequestWebhookEvent.create({
      data: input,
    })

    return {
      event,
      created: true,
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const event = await prisma.gitHubPullRequestWebhookEvent.findUnique({
        where: {
          deliveryId: input.deliveryId,
        },
      })

      return {
        event,
        created: false,
      }
    }

    throw error
  }
}

export async function findGitHubPullRequestWebhookEventById(id: string) {
  return prisma.gitHubPullRequestWebhookEvent.findUnique({
    where: { id },
    include: {
      repository: {
        include: {
          installation: {
            include: {
              connectedByUser: true,
            },
          },
        },
      },
    },
  })
}

export async function markGitHubPullRequestWebhookEventProcessing(id: string) {
  return prisma.gitHubPullRequestWebhookEvent.update({
    where: { id },
    data: {
      status: 'PROCESSING',
      processingStartedAt: new Date(),
      attemptCount: {
        increment: 1,
      },
      lastErrorCode: null,
      lastErrorMessage: null,
    },
  })
}

export async function markGitHubPullRequestWebhookEventProcessed(id: string) {
  return prisma.gitHubPullRequestWebhookEvent.update({
    where: { id },
    data: {
      status: 'PROCESSED',
      processedAt: new Date(),
      lastErrorCode: null,
      lastErrorMessage: null,
    },
  })
}

export async function markGitHubPullRequestWebhookEventFailed(input: {
  id: string
  code?: string | null
  message?: string | null
}) {
  return prisma.gitHubPullRequestWebhookEvent.update({
    where: { id: input.id },
    data: {
      status: 'FAILED',
      lastErrorCode: input.code ?? null,
      lastErrorMessage: input.message ?? null,
    },
  })
}

export async function upsertGitHubPullRequestAnalysis(input: {
  githubPullRequestId: string
  repositoryId: string
  sourceEventId?: string | null
  category: string
  title: string
  summary: string
  customerImpact: string
  confidence: number
  evidence: Prisma.InputJsonValue
  modelProvider: string
  modelName: string
}) {
  return prisma.gitHubPullRequestAnalysis.upsert({
    where: {
      githubPullRequestId: input.githubPullRequestId,
    },
    create: {
      ...input,
      sourceEventId: input.sourceEventId ?? null,
      analyzedAt: new Date(),
    },
    update: {
      sourceEventId: input.sourceEventId ?? null,
      category: input.category,
      title: input.title,
      summary: input.summary,
      customerImpact: input.customerImpact,
      confidence: input.confidence,
      evidence: input.evidence,
      modelProvider: input.modelProvider,
      modelName: input.modelName,
      analyzedAt: new Date(),
    },
  })
}

export async function markGitHubPullRequestEventProcessed(id: string) {
  return prisma.gitHubPullRequestEvent.update({
    where: { id },
    data: {
      processedAt: new Date(),
    },
  })
}

export async function markGitHubPushEventProcessed(id: string) {
  return prisma.gitHubPushEvent.update({
    where: { id },
    data: {
      processedAt: new Date(),
    },
  })
}

export async function updateGitHubRepositoryLastMainProcessedSha(input: {
  id: string
  sha: string
}) {
  return prisma.gitHubRepository.update({
    where: {
      id: input.id,
    },
    data: {
      lastMainProcessedSha: input.sha,
    },
  })
}
