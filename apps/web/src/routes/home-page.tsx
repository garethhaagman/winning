import type {
  GitHubPullRequestAnalysis,
  GitHubRepositorySummary,
} from '@winning/types'
import { UserCircle } from '@phosphor-icons/react'
import { useLoaderData } from 'react-router-dom'

import type { AuthSession } from '@winning/types'
import { Button } from '../components/ui/button'
import { getLoginUrl } from '../lib/api-client'
import { EngineeringDashboard } from './engineering-dashboard'
import { homePageLoader } from './home-page-loader'
import { SalesDashboard } from './sales-dashboard'

type HomePageViewProps = {
  session: AuthSession
  githubAnalyses: GitHubPullRequestAnalysis[]
  githubRepositories: GitHubRepositorySummary[]
  githubNeedsReconnect: boolean
}

export function HomePageView({
  session,
  githubAnalyses,
  githubRepositories,
  githubNeedsReconnect,
}: HomePageViewProps) {
  const user = session.authenticated ? session.user : null

  if (user) {
    if (session.role === 'sales') {
      return <SalesDashboard user={user} />
    }

    if (session.role === 'engineering') {
      return (
        <EngineeringDashboard
          user={user}
          githubAnalyses={githubAnalyses}
          githubRepositories={githubRepositories}
          githubNeedsReconnect={githubNeedsReconnect}
        />
      )
    }

    return (
      <section className="flex flex-1 flex-col py-space-page-y">
        <div>
          <h1 className="text-3xl font-medium text-foreground">
            Welcome back, {user.firstName ?? user.email}
          </h1>
          <p className="mt-space-xs text-secondary">
            Your dashboard is ready.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-1 flex-col items-center justify-center">
      <UserCircle size={24} weight="regular" className="text-muted" />
      <div className="mt-space-md">
        <Button size="sm" asChild>
          <a href={getLoginUrl('/')}>Sign in</a>
        </Button>
      </div>
    </section>
  )
}

export function HomePage() {
  const { session, githubAnalyses, githubRepositories, githubNeedsReconnect } =
    useLoaderData() as Exclude<
    Awaited<ReturnType<typeof homePageLoader>>,
    Response
  >

  return (
    <HomePageView
      session={session}
      githubAnalyses={githubAnalyses}
      githubRepositories={githubRepositories}
      githubNeedsReconnect={githubNeedsReconnect}
    />
  )
}
