import {
  ApiClientError,
  fetchAuthSession,
  fetchLiveGitHubRepositories,
  fetchRecentGitHubPullRequestAnalyses,
} from '../lib/api-client'
import type { GitHubRepositorySummary } from '@winning/types'

export async function homePageLoader() {
  const session = await fetchAuthSession()
  const githubAnalyses =
    session.authenticated && session.role === 'engineering' && session.integrations.github
      ? await fetchRecentGitHubPullRequestAnalyses()
      : []
  let githubRepositories: GitHubRepositorySummary[] = []
  let githubNeedsReconnect = false

  if (
    session.authenticated &&
    session.role === 'engineering' &&
    session.integrations.github
  ) {
    try {
      githubRepositories = await fetchLiveGitHubRepositories()
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        error.code === 'github_installation_not_found'
      ) {
        githubNeedsReconnect = true
      } else {
        throw error
      }
    }
  }

  return { session, githubAnalyses, githubRepositories, githubNeedsReconnect }
}
