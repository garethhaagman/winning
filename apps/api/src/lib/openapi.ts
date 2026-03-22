import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi'
import {
  ApiErrorEnvelopeSchema,
  ApiHealthResponseSchema,
  AuthSessionResponseSchema,
  CsrfTokenResponseSchema,
  LogoutResponseSchema,
  OnboardingStatusResponseSchema,
  UpdateRoleRequestSchema,
} from '@winning/types'
import { Router } from 'express'
import swaggerUi from 'swagger-ui-express'
import { z } from 'zod'

extendZodWithOpenApi(z)

const registry = new OpenAPIRegistry()

const ApiErrorEnvelope = registry.register(
  'ApiErrorEnvelope',
  ApiErrorEnvelopeSchema
)
const ApiHealthResponse = registry.register(
  'ApiHealthResponse',
  ApiHealthResponseSchema
)
const AuthSessionResponse = registry.register(
  'AuthSessionResponse',
  AuthSessionResponseSchema
)
const CsrfTokenResponse = registry.register(
  'CsrfTokenResponse',
  CsrfTokenResponseSchema
)
const LogoutResponse = registry.register('LogoutResponse', LogoutResponseSchema)
const OnboardingStatusResponse = registry.register(
  'OnboardingStatusResponse',
  OnboardingStatusResponseSchema
)
const UpdateRoleRequest = registry.register(
  'UpdateRoleRequest',
  UpdateRoleRequestSchema
)
const RootResponse = registry.register(
  'RootResponse',
  z.object({
    success: z.literal(true),
    data: z.object({
      name: z.string(),
      status: z.string(),
    }),
  })
)

registry.registerPath({
  method: 'get',
  path: '/',
  tags: ['Root'],
  summary: 'Get API root status',
  responses: {
    200: {
      description: 'API root response',
      content: {
        'application/json': {
          schema: RootResponse,
        },
      },
    },
  },
})

for (const path of ['/health', '/ready'] as const) {
  registry.registerPath({
    method: 'get',
    path,
    tags: ['Health'],
    summary: path === '/health' ? 'Get API health' : 'Get API readiness',
    responses: {
      200: {
        description: 'Health response',
        content: {
          'application/json': {
            schema: ApiHealthResponse,
          },
        },
      },
    },
  })
}

registry.registerPath({
  method: 'get',
  path: '/auth/session',
  tags: ['Auth'],
  summary: 'Get auth session',
  responses: {
    200: {
      description: 'Current session response',
      content: {
        'application/json': {
          schema: AuthSessionResponse,
        },
      },
    },
  },
})

registry.registerPath({
  method: 'get',
  path: '/auth/csrf-token',
  tags: ['Auth'],
  summary: 'Get CSRF token',
  responses: {
    200: {
      description: 'CSRF token response',
      content: {
        'application/json': {
          schema: CsrfTokenResponse,
        },
      },
    },
  },
})

for (const authPath of [
  {
    path: '/auth/login',
    summary: 'Start WorkOS sign-in',
  },
  {
    path: '/auth/signup',
    summary: 'Start WorkOS sign-up',
  },
] as const) {
  registry.registerPath({
    method: 'get',
    path: authPath.path,
    tags: ['Auth'],
    summary: authPath.summary,
    request: {
      query: z.object({
        returnTo: z.string().optional(),
      }),
    },
    responses: {
      302: {
        description: 'Redirects to WorkOS',
      },
      400: {
        description: 'WorkOS configuration error',
        content: {
          'application/json': {
            schema: ApiErrorEnvelope,
          },
        },
      },
    },
  })
}

registry.registerPath({
  method: 'get',
  path: '/integrations/github/connect',
  tags: ['Integrations'],
  summary: 'Start GitHub app installation',
  request: {
    query: z.object({
      returnTo: z.string().optional(),
    }),
  },
  responses: {
    302: {
      description: 'Redirects to GitHub',
    },
  },
})

registry.registerPath({
  method: 'get',
  path: '/integrations/github/callback',
  tags: ['Integrations'],
  summary: 'Handle GitHub app install callback',
  responses: {
    302: {
      description: 'Redirects back to the app',
    },
  },
})

for (const integrationPath of [
  {
    path: '/integrations/slack/connect',
    summary: 'Start Slack OAuth',
  },
  {
    path: '/integrations/linear/connect',
    summary: 'Start Linear OAuth',
  },
] as const) {
  registry.registerPath({
    method: 'get',
    path: integrationPath.path,
    tags: ['Integrations'],
    summary: integrationPath.summary,
    request: {
      query: z.object({
        returnTo: z.string().optional(),
      }),
    },
    responses: {
      302: {
        description: 'Redirects to the provider',
      },
      400: {
        description: 'Provider configuration error',
        content: {
          'application/json': {
            schema: ApiErrorEnvelope,
          },
        },
      },
    },
  })
}

for (const callbackPath of [
  {
    path: '/integrations/slack/callback',
    summary: 'Handle Slack OAuth callback',
  },
  {
    path: '/integrations/linear/callback',
    summary: 'Handle Linear OAuth callback',
  },
] as const) {
  registry.registerPath({
    method: 'get',
    path: callbackPath.path,
    tags: ['Integrations'],
    summary: callbackPath.summary,
    request: {
      query: z.object({
        code: z.string(),
        state: z.string(),
      }),
    },
    responses: {
      302: {
        description: 'Redirects back to the app',
      },
      400: {
        description: 'OAuth callback failed',
        content: {
          'application/json': {
            schema: ApiErrorEnvelope,
          },
        },
      },
    },
  })
}

registry.registerPath({
  method: 'get',
  path: '/auth/callback',
  tags: ['Auth'],
  summary: 'Handle WorkOS callback',
  request: {
    query: z.object({
      code: z.string(),
      state: z.string().optional(),
    }),
  },
  responses: {
    302: {
      description: 'Redirects back to the app',
    },
  },
})

registry.registerPath({
  method: 'post',
  path: '/auth/logout',
  tags: ['Auth'],
  summary: 'Log out current user',
  security: [{ cookieAuth: [], csrfHeader: [] }],
  responses: {
    200: {
      description: 'Logout URL response',
      content: {
        'application/json': {
          schema: LogoutResponse,
        },
      },
    },
    403: {
      description: 'CSRF validation failed',
      content: {
        'application/json': {
          schema: ApiErrorEnvelope,
        },
      },
    },
  },
})

registry.registerPath({
  method: 'patch',
  path: '/settings/role',
  tags: ['Settings'],
  summary: 'Update onboarding role',
  security: [{ cookieAuth: [], csrfHeader: [] }],
  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: UpdateRoleRequest,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Updated onboarding state',
      content: {
        'application/json': {
          schema: OnboardingStatusResponse,
        },
      },
    },
    403: {
      description: 'CSRF validation failed',
      content: {
        'application/json': {
          schema: ApiErrorEnvelope,
        },
      },
    },
  },
})

const generator = new OpenApiGeneratorV31(registry.definitions)

const openApiDocument = generator.generateDocument({
  openapi: '3.1.0',
  info: {
    title: 'Legendary API',
    version: '1.0.0',
    description: 'Development API documentation for the Legendary backend.',
  },
  servers: [
    {
      url: '/api',
      description: 'Current API base path',
    },
  ],
  tags: [
    { name: 'Root' },
    { name: 'Health' },
    { name: 'Auth' },
    { name: 'Settings' },
    { name: 'Integrations' },
  ],
})

openApiDocument.components = {
  ...openApiDocument.components,
  securitySchemes: {
    cookieAuth: {
      type: 'apiKey',
      in: 'cookie',
      name: 'wos-session',
    },
    csrfHeader: {
      type: 'apiKey',
      in: 'header',
      name: 'x-csrf-token',
    },
  },
}

export function createDocsRouter() {
  const router = Router()

  router.get('/openapi.json', (_request, response) => {
    response.json(openApiDocument)
  })

  router.use('/', swaggerUi.serve, swaggerUi.setup(openApiDocument))

  return router
}
