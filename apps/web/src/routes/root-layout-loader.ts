import { fetchAuthSession } from '../lib/api-client'

export async function rootLayoutLoader() {
  const session = await fetchAuthSession()

  return { session }
}
