import { z } from 'zod'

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

export const ApiHealthSchema = z.object({
  service: z.literal('api'),
  timestamp: z.string(),
  database: DependencyStatusSchema,
  redis: DependencyStatusSchema,
})

export const ApiHealthResponseSchema = ApiSuccessEnvelopeSchema(ApiHealthSchema)

export type ApiError = z.infer<typeof ApiErrorSchema>
export type ApiSuccessEnvelope<T> = {
  success: true
  data: T
}
export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>
export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope
export type DependencyStatus = z.infer<typeof DependencyStatusSchema>
export type ApiHealth = z.infer<typeof ApiHealthSchema>
export type ApiHealthResponse = z.infer<typeof ApiHealthResponseSchema>
