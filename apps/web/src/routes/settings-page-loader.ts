import { redirect } from 'react-router-dom'

import { fetchAuthSession, fetchSlackChannels } from '../lib/api-client'

export async function settingsPageLoader() {
  const session = await fetchAuthSession()

  if (!session.authenticated) {
    return redirect('/')
  }

  const slack =
    session.integrations.slack
      ? await fetchSlackChannels()
      : { channels: [], selectedChannelId: null }

  return { session, slack }
}
