import type { UserRole } from '@prisma/client'

import { prisma } from '../lib/prisma'

export async function findUserByWorkosId(workosId: string) {
  return prisma.user.findUnique({
    where: { workosId },
  })
}

export async function upsertUserByWorkosId(data: {
  workosId: string
  email: string
  name: string | null
}) {
  return prisma.user.upsert({
    where: { workosId: data.workosId },
    create: {
      workosId: data.workosId,
      email: data.email,
      name: data.name,
    },
    update: {
      email: data.email,
      name: data.name,
    },
  })
}

export async function updateUserRole(workosId: string, role: UserRole) {
  return prisma.user.update({
    where: { workosId },
    data: {
      role,
      onboardingCompleted: true,
    },
  })
}
