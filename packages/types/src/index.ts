import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

extendZodWithOpenApi(z)

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
})

export const ApiSuccessEnvelopeSchema = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({
    success: z.literal(true),
    data: schema,
  })

export const ApiErrorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: ApiErrorSchema,
})

export const ApiEnvelopeSchema = <T extends z.ZodTypeAny>(schema: T) =>
  z.union([ApiSuccessEnvelopeSchema(schema), ApiErrorEnvelopeSchema])

export const DependencyStatusSchema = z.object({
  ok: z.boolean(),
  message: z.string(),
})

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  profilePictureUrl: z.string().url().nullable(),
})

export const UserRoleSchema = z.enum(['sales', 'engineering'])

export const IntegrationProviderSchema = z.enum(['github', 'slack', 'linear'])

export const IntegrationConnectionSchema = z.object({
  provider: IntegrationProviderSchema,
  connected: z.boolean(),
})

export const IntegrationStatusSchema = z.object({
  github: z.boolean(),
  slack: z.boolean(),
  linear: z.boolean(),
})

export const GitHubPullRequestEventSummarySchema = z.object({
  id: z.string(),
  deliveryId: z.string(),
  repositoryFullName: z.string(),
  action: z.string(),
  number: z.number(),
  title: z.string(),
  url: z.string().url(),
  state: z.string(),
  isMerged: z.boolean(),
  baseBranch: z.string(),
  headBranch: z.string(),
  authorLogin: z.string().nullable(),
  updatedAt: z.string().nullable(),
  processedAt: z.string().nullable(),
})

export const GitHubPullRequestEventsSchema = z.object({
  events: z.array(GitHubPullRequestEventSummarySchema),
})

export const GitHubRepositorySummarySchema = z.object({
  githubRepositoryId: z.string(),
  name: z.string(),
  fullName: z.string(),
  defaultBranch: z.string(),
})

export const GitHubRepositoriesSchema = z.object({
  repositories: z.array(GitHubRepositorySummarySchema),
})

export const ChangeCategorySchema = z.enum(['FEATURE', 'BUG_FIX', 'OTHER'])

export const GitHubPullRequestAnalysisSchema = z.object({
  githubPullRequestId: z.string(),
  repositoryFullName: z.string(),
  category: ChangeCategorySchema,
  title: z.string(),
  summary: z.string(),
  customerImpact: z.string(),
  confidence: z.number(),
  evidence: z.array(z.string()),
  analyzedAt: z.string(),
})

export const GitHubPullRequestAnalysesSchema = z.object({
  analyses: z.array(GitHubPullRequestAnalysisSchema),
})

export const SlackChannelSchema = z.object({
  id: z.string(),
  name: z.string(),
})

export const SlackChannelsSchema = z.object({
  channels: z.array(SlackChannelSchema),
  selectedChannelId: z.string().nullable(),
})

export const UpdateSlackChannelRequestSchema = z.object({
  channelId: z.string(),
})

export const AuthSessionSchema = z.object({
  authenticated: z.boolean(),
  user: AuthUserSchema.nullable(),
  role: UserRoleSchema.nullable(),
  integrations: IntegrationStatusSchema,
})

export const OnboardingStatusSchema = z.object({
  role: UserRoleSchema.nullable(),
  integrations: IntegrationStatusSchema,
})

export const UpdateRoleRequestSchema = z.object({
  role: UserRoleSchema.nullable(),
})

export const CsrfTokenSchema = z.object({
  csrfToken: z.string(),
})

export const LogoutSchema = z.object({
  logoutUrl: z.string().url(),
})

export const ApiHealthSchema = z.object({
  service: z.literal('api'),
  timestamp: z.string(),
  database: DependencyStatusSchema,
  redis: DependencyStatusSchema,
})

export const ApiHealthResponseSchema = ApiSuccessEnvelopeSchema(ApiHealthSchema)
export const AuthSessionResponseSchema =
  ApiSuccessEnvelopeSchema(AuthSessionSchema)
export const CsrfTokenResponseSchema = ApiSuccessEnvelopeSchema(CsrfTokenSchema)
export const LogoutResponseSchema = ApiSuccessEnvelopeSchema(LogoutSchema)
export const OnboardingStatusResponseSchema =
  ApiSuccessEnvelopeSchema(OnboardingStatusSchema)
export const GitHubPullRequestEventsResponseSchema =
  ApiSuccessEnvelopeSchema(GitHubPullRequestEventsSchema)
export const GitHubRepositoriesResponseSchema =
  ApiSuccessEnvelopeSchema(GitHubRepositoriesSchema)
export const GitHubPullRequestAnalysesResponseSchema =
  ApiSuccessEnvelopeSchema(GitHubPullRequestAnalysesSchema)
export const SlackChannelsResponseSchema =
  ApiSuccessEnvelopeSchema(SlackChannelsSchema)

export type ApiError = z.infer<typeof ApiErrorSchema>
export type ApiSuccessEnvelope<T> = {
  success: true
  data: T
}
export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>
export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope
export type DependencyStatus = z.infer<typeof DependencyStatusSchema>
export type AuthUser = z.infer<typeof AuthUserSchema>
export type AuthSession = z.infer<typeof AuthSessionSchema>
export type IntegrationProvider = z.infer<typeof IntegrationProviderSchema>
export type IntegrationConnection = z.infer<typeof IntegrationConnectionSchema>
export type IntegrationStatus = z.infer<typeof IntegrationStatusSchema>
export type GitHubPullRequestEventSummary = z.infer<
  typeof GitHubPullRequestEventSummarySchema
>
export type GitHubPullRequestEvents = z.infer<
  typeof GitHubPullRequestEventsSchema
>
export type GitHubRepositorySummary = z.infer<
  typeof GitHubRepositorySummarySchema
>
export type GitHubRepositories = z.infer<typeof GitHubRepositoriesSchema>
export type ChangeCategory = z.infer<typeof ChangeCategorySchema>
export type GitHubPullRequestAnalysis = z.infer<
  typeof GitHubPullRequestAnalysisSchema
>
export type GitHubPullRequestAnalyses = z.infer<
  typeof GitHubPullRequestAnalysesSchema
>
export type SlackChannel = z.infer<typeof SlackChannelSchema>
export type SlackChannels = z.infer<typeof SlackChannelsSchema>
export type UpdateSlackChannelRequest = z.infer<
  typeof UpdateSlackChannelRequestSchema
>
export type CsrfToken = z.infer<typeof CsrfTokenSchema>
export type Logout = z.infer<typeof LogoutSchema>
export type ApiHealth = z.infer<typeof ApiHealthSchema>
export type ApiHealthResponse = z.infer<typeof ApiHealthResponseSchema>
export type AuthSessionResponse = z.infer<typeof AuthSessionResponseSchema>
export type CsrfTokenResponse = z.infer<typeof CsrfTokenResponseSchema>
export type LogoutResponse = z.infer<typeof LogoutResponseSchema>
export type UserRole = z.infer<typeof UserRoleSchema>
export type OnboardingStatus = z.infer<typeof OnboardingStatusSchema>
export type UpdateRoleRequest = z.infer<typeof UpdateRoleRequestSchema>
export type OnboardingStatusResponse = z.infer<
  typeof OnboardingStatusResponseSchema
>
export type GitHubPullRequestEventsResponse = z.infer<
  typeof GitHubPullRequestEventsResponseSchema
>
export type GitHubRepositoriesResponse = z.infer<
  typeof GitHubRepositoriesResponseSchema
>
export type GitHubPullRequestAnalysesResponse = z.infer<
  typeof GitHubPullRequestAnalysesResponseSchema
>
export type SlackChannelsResponse = z.infer<
  typeof SlackChannelsResponseSchema
>
