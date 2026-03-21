import {
  ApiErrorEnvelopeSchema,
  ApiHealthResponseSchema,
  type ApiHealth,
} from '@winning/shared-types'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

export async function fetchApiHealth(): Promise<ApiHealth> {
  const response = await fetch(`${apiUrl}/api/health`)
  const body = await response.json()

  if (!response.ok) {
    const error = ApiErrorEnvelopeSchema.safeParse(body)

    if (error.success) {
      throw new Error(error.data.error.message)
    }

    throw new Error('Unable to reach API')
  }

  const parsed = ApiHealthResponseSchema.parse(body)

  return parsed.data
}
