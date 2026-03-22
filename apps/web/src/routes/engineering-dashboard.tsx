import type {
  AuthUser,
  GitHubPullRequestEventSummary,
  GitHubRepositorySummary,
} from '@winning/types'

import { Panel } from '../components/ui/panel'

type EngineeringDashboardProps = {
  user: AuthUser
  githubEvents: GitHubPullRequestEventSummary[]
  githubRepositories: GitHubRepositorySummary[]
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
  githubEvents,
  githubRepositories,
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
        <Panel eyebrow="GitHub" title="Pull request history">
          {githubEvents.length === 0 ? (
            <p className="text-sm text-muted">
              No GitHub pull request events have been received yet.
            </p>
          ) : (
            <div className="space-y-space-sm">
              {githubEvents.map((event) => (
                <div
                  key={event.id}
                  className="rounded-control border border-border bg-page px-space-md py-space-sm"
                >
                  <div className="flex items-start justify-between gap-space-md">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-muted">
                        Repository
                      </p>
                      <p className="mt-space-2xs text-sm font-medium text-foreground">
                        {event.repositoryFullName}
                      </p>
                      <p className="mt-space-2xs text-xs uppercase tracking-widest text-muted">
                        {event.action} #{event.number}
                      </p>
                    </div>
                    <p className="text-xs text-muted">
                      {event.updatedAt ? formatTimestamp(event.updatedAt) : 'Pending'}
                    </p>
                  </div>
                  <p className="mt-space-sm text-sm text-foreground">
                    <a href={event.url} target="_blank" rel="noreferrer">
                      {event.title}
                    </a>
                  </p>
                  <div className="mt-space-sm flex flex-wrap items-center gap-space-xs text-sm text-secondary">
                    <span className="rounded-pill border border-border bg-surface-alt px-space-xs py-space-2xs font-medium text-foreground">
                      {event.baseBranch}
                    </span>
                    <span>from</span>
                    <span className="rounded-pill border border-border bg-surface-alt px-space-xs py-space-2xs font-medium text-foreground">
                      {event.headBranch}
                    </span>
                    <span className="text-muted">
                      {event.authorLogin ? `by ${event.authorLogin}` : ''}
                    </span>
                    {event.isMerged ? (
                      <span className="rounded-pill border border-border bg-surface-alt px-space-xs py-space-2xs font-medium text-foreground">
                        merged
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel eyebrow="Repositories" title="Connected repositories">
          {githubRepositories.length === 0 ? (
            <p className="text-sm text-muted">
              No repositories were returned from GitHub for this installation.
            </p>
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
                  <p className="mt-space-2xs text-xs uppercase tracking-widest text-muted">
                    default branch {repository.defaultBranch}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </section>
  )
}
