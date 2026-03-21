import { redirect } from 'react-router-dom'

import { fetchAuthSession } from '../lib/api-client'

export async function settingsPageLoader() {
  const session = await fetchAuthSession()

  if (!session.authenticated) {
    return redirect('/')
  }

  return { session }
}
