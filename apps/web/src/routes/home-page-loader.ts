import {
  fetchAuthSession,
  fetchLiveGitHubRepositories,
  fetchRecentGitHubPullRequestAnalyses,
} from '../lib/api-client'

export async function homePageLoader() {
  const session = await fetchAuthSession()
  const githubAnalyses =
    session.authenticated && session.role === 'engineering' && session.integrations.github
      ? await fetchRecentGitHubPullRequestAnalyses()
      : []
  const githubRepositories =
    session.authenticated && session.role === 'engineering' && session.integrations.github
      ? await fetchLiveGitHubRepositories()
      : []

  return { session, githubAnalyses, githubRepositories }
}
