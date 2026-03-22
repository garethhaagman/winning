import {
  fetchAuthSession,
  fetchLiveGitHubRepositories,
  fetchRecentGitHubPullRequestEvents,
} from '../lib/api-client'

export async function homePageLoader() {
  const session = await fetchAuthSession()
  const githubEvents =
    session.authenticated && session.role === 'engineering' && session.integrations.github
      ? await fetchRecentGitHubPullRequestEvents()
      : []
  const githubRepositories =
    session.authenticated && session.role === 'engineering' && session.integrations.github
      ? await fetchLiveGitHubRepositories()
      : []

  return { session, githubEvents, githubRepositories }
}
