import type {
  AuthUser,
  GitHubPullRequestAnalysis,
  GitHubRepositorySummary,
} from '@winning/types'

import { Button } from '../components/ui/button'
import { Panel } from '../components/ui/panel'
import { getGitHubConnectUrl } from '../lib/api-client'

type EngineeringDashboardProps = {
  user: AuthUser
  githubAnalyses: GitHubPullRequestAnalysis[]
  githubRepositories: GitHubRepositorySummary[]
  githubNeedsReconnect: boolean
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export function EngineeringDashboard({
  user,
  githubAnalyses,
  githubRepositories,
  githubNeedsReconnect,
}: EngineeringDashboardProps) {
  return (
    <section className="flex flex-1 flex-col py-space-page-y">
      <div>
        <h1 className="text-3xl font-medium text-foreground">
          Welcome back, {user.firstName ?? user.email}
        </h1>
        <p className="mt-space-xs text-sm text-secondary">
          Your engineering dashboard is ready.
        </p>
      </div>

      <div className="mt-space-xl grid gap-space-lg lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
        <Panel eyebrow="GitHub" title="Pull request summaries">
          {githubAnalyses.length === 0 ? (
            <p className="text-sm text-muted">
              No GitHub pull request summaries have been generated yet.
            </p>
          ) : (
            <div className="space-y-space-sm">
              {githubAnalyses.map((analysis) => (
                <div
                  key={analysis.githubPullRequestId}
                  className="rounded-control border border-border bg-page px-space-md py-space-sm"
                >
                  <div className="flex items-start justify-between gap-space-md">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-muted">
                        Repository
                      </p>
                      <p className="mt-space-2xs text-sm font-medium text-foreground">
                        {analysis.repositoryFullName}
                      </p>
                      <div className="mt-space-2xs flex items-center gap-space-xs">
                        <span className="rounded-pill border border-border bg-surface-alt px-space-xs py-space-2xs text-xs font-medium text-foreground">
                          {analysis.category}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted">
                      {formatTimestamp(analysis.analyzedAt)}
                    </p>
                  </div>
                  <p className="mt-space-sm text-sm text-foreground">
                    {analysis.title}
                  </p>
                  <p className="mt-space-sm text-sm text-secondary">
                    {analysis.summary}
                  </p>
                  <p className="mt-space-sm text-sm text-foreground">
                    {analysis.customerImpact}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel eyebrow="Repositories" title="Connected repositories">
          {githubNeedsReconnect ? (
            <div>
              <p className="text-sm text-muted">
                Your GitHub installation is no longer valid. Reconnect GitHub to
                refresh your repositories.
              </p>
              <div className="mt-space-md">
                <Button size="sm" asChild>
                  <a href={getGitHubConnectUrl('/')}>Connect GitHub</a>
                </Button>
              </div>
            </div>
          ) : githubRepositories.length === 0 ? (
            <div>
              <p className="text-sm text-muted">
                No repositories were returned from GitHub for this installation.
              </p>
              <div className="mt-space-md">
                <Button size="sm" asChild>
                  <a href={getGitHubConnectUrl('/')}>Connect GitHub</a>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-space-sm">
              {githubRepositories.map((repository) => (
                <div
                  key={repository.githubRepositoryId}
                  className="rounded-control border border-border bg-page px-space-md py-space-sm"
                >
                  <p className="text-sm font-medium text-foreground">
                    {repository.fullName}
                  </p>
                  <div className="mt-space-2xs flex items-center gap-space-xs">
                    <span
                      className="h-2.5 w-2.5 rounded-control bg-success"
                      aria-hidden="true"
                    />
                    <span className="text-xs uppercase tracking-widest text-muted">
                      connected
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </section>
  )
}
