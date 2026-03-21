import { PrismaClient } from '@prisma/client'

import { env } from './env'

declare global {
  var prisma: PrismaClient | undefined
}

export const prisma = globalThis.prisma ?? new PrismaClient()

if (env.nodeEnv !== 'production') {
  globalThis.prisma = prisma
}
