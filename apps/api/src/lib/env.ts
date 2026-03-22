import { config } from 'dotenv'
import { z } from 'zod'

config({ quiet: true })

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().default(3001),
  APP_URL: z.string().url().default('http://localhost:5173'),
  API_URL: z.string().url().default('http://localhost:3001'),
  CORS_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1)
    .default(
      'postgresql://winning:winning@localhost:5432/winning?schema=public'
    ),
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  WORKOS_API_KEY: z.string().optional(),
  WORKOS_CLIENT_ID: z.string().optional(),
  WORKOS_COOKIE_PASSWORD: z.string().min(32).optional(),
  WORKOS_REDIRECT_URI: z
    .string()
    .url()
    .default('http://localhost:3001/api/auth/callback'),
  WORKOS_LOGOUT_REDIRECT_URI: z
    .string()
    .url()
    .default('http://localhost:5173'),
  CSRF_SECRET: z.string().min(16).default('winning-local-csrf-secret-1234'),
  GITHUB_APP_SLUG: z.string().optional(),
  GITHUB_APP_ID: z.string().optional(),
  GITHUB_APP_PRIVATE_KEY: z.string().optional(),
  GITHUB_WEBHOOK_SECRET: z.string().optional(),
  SLACK_CLIENT_ID: z.string().optional(),
  SLACK_CLIENT_SECRET: z.string().optional(),
  SLACK_REDIRECT_URI: z
    .string()
    .url()
    .default('http://localhost:3001/api/integrations/slack/callback'),
  LINEAR_CLIENT_ID: z.string().optional(),
  LINEAR_CLIENT_SECRET: z.string().optional(),
  LINEAR_REDIRECT_URI: z
    .string()
    .url()
    .default('http://localhost:3001/api/integrations/linear/callback'),
})

const parsed = EnvSchema.parse(process.env)

export const env = {
  nodeEnv: parsed.NODE_ENV,
  port: parsed.PORT,
  appUrl: parsed.APP_URL,
  apiUrl: parsed.API_URL,
  corsOrigin: parsed.CORS_ORIGIN,
  databaseUrl: parsed.DATABASE_URL,
  redisUrl: parsed.REDIS_URL,
  workosApiKey: parsed.WORKOS_API_KEY,
  workosClientId: parsed.WORKOS_CLIENT_ID,
  workosCookiePassword: parsed.WORKOS_COOKIE_PASSWORD,
  workosRedirectUri: parsed.WORKOS_REDIRECT_URI,
  workosLogoutRedirectUri: parsed.WORKOS_LOGOUT_REDIRECT_URI,
  csrfSecret: parsed.CSRF_SECRET,
  githubAppSlug: parsed.GITHUB_APP_SLUG,
  githubAppId: parsed.GITHUB_APP_ID,
  githubAppPrivateKey: parsed.GITHUB_APP_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  githubWebhookSecret: parsed.GITHUB_WEBHOOK_SECRET,
  slackClientId: parsed.SLACK_CLIENT_ID,
  slackClientSecret: parsed.SLACK_CLIENT_SECRET,
  slackRedirectUri: parsed.SLACK_REDIRECT_URI,
  linearClientId: parsed.LINEAR_CLIENT_ID,
  linearClientSecret: parsed.LINEAR_CLIENT_SECRET,
  linearRedirectUri: parsed.LINEAR_REDIRECT_URI,
}
