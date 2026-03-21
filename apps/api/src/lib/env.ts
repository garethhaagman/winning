import { config } from 'dotenv'
import { z } from 'zod'

config()

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().default(3001),
  CORS_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1)
    .default(
      'postgresql://winning:winning@localhost:5432/winning?schema=public'
    ),
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
})

const parsed = EnvSchema.parse(process.env)

export const env = {
  nodeEnv: parsed.NODE_ENV,
  port: parsed.PORT,
  corsOrigin: parsed.CORS_ORIGIN,
  databaseUrl: parsed.DATABASE_URL,
  redisUrl: parsed.REDIS_URL,
}
