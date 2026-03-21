import { useLoaderData } from 'react-router-dom'

import type { AuthSession } from '@winning/types'
import { Button } from '../components/ui/button'
import { getLoginUrl, getSignUpUrl } from '../lib/api-client'
import { EngineeringDashboard } from './engineering-dashboard'
import { homePageLoader } from './home-page-loader'
import { SalesDashboard } from './sales-dashboard'

type HomePageViewProps = {
  session: AuthSession
}

export function HomePageView({ session }: HomePageViewProps) {
  const user = session.authenticated ? session.user : null

  if (user) {
    if (session.role === 'sales') {
      return <SalesDashboard user={user} />
    }

    if (session.role === 'engineering') {
      return <EngineeringDashboard user={user} />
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
    <section className="flex flex-1 items-center justify-center px-space-page-x py-space-page-y">
      <div className="w-full max-w-md overflow-hidden rounded-dialog border border-border bg-surfaceAlt p-space-xl shadow-overlay">
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          : Account :
        </p>
        <h1 className="mt-space-xs text-3xl font-medium text-foreground">
          Sign in to{' '}
          <em className="font-display not-italic">Legendary</em>
        </h1>
        <p className="mt-space-sm text-sm text-secondary">
          Sign in or create an account to get started.
        </p>
        <div className="mt-space-lg flex flex-col gap-space-sm">
          <Button className="w-full" asChild>
            <a href={getLoginUrl('/')}>Sign in</a>
          </Button>
          <Button className="w-full" asChild variant="secondary">
            <a href={getSignUpUrl('/')}>Create account</a>
          </Button>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  const { session } = useLoaderData() as Exclude<
    Awaited<ReturnType<typeof homePageLoader>>,
    Response
  >

  return <HomePageView session={session} />
}
