import { redirect } from 'react-router-dom'

import { fetchAuthSession } from '../lib/api-client'

export async function homePageLoader() {
  const session = await fetchAuthSession()

  if (session.authenticated && !session.onboardingCompleted) {
    return redirect('/onboarding')
  }

  return { session }
}
