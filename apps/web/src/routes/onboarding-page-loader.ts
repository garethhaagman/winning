import { redirect } from 'react-router-dom'

import { fetchAuthSession } from '../lib/api-client'

export async function onboardingPageLoader() {
  const session = await fetchAuthSession()

  if (!session.authenticated) {
    return redirect('/')
  }

  if (session.onboardingCompleted) {
    return redirect('/')
  }

  return { session }
}
