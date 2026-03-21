import { fetchAuthSession } from '../lib/api-client'

export async function homePageLoader() {
  const session = await fetchAuthSession()

  return { session }
}
