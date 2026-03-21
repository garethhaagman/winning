import { UserCircle } from '@phosphor-icons/react'
import { useState } from 'react'
import { useLoaderData } from 'react-router-dom'

import type { AuthSession } from '@winning/types'
import { Button } from '../components/ui/button'
import { Panel } from '../components/ui/panel'
import { getLoginUrl, getSignUpUrl, logout } from '../lib/api-client'
import { homePageLoader } from './home-page-loader'

type HomePageViewProps = {
  session: AuthSession
}

export function HomePageView({ session }: HomePageViewProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    try {
      setIsSigningOut(true)
      const logoutUrl = await logout()

      window.location.href = logoutUrl
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <section className="flex flex-1 items-center justify-center py-space-page-y">
      <div className="w-full max-w-xl">
        <Panel
          eyebrow="Authentication"
          title={
            session.authenticated && session.user
              ? `Welcome ${session.user.firstName ?? session.user.email}`
              : 'Sign in with WorkOS'
          }
        >
          <div className="flex flex-col gap-space-md">
            <div className="flex items-center gap-space-sm text-foreground">
              <UserCircle className="text-accent" size={24} weight="duotone" />
              <div>
                <p className="font-medium">
                  {session.authenticated && session.user
                    ? session.user.email
                    : 'No active session'}
                </p>
                <p className="text-sm text-secondary">
                  {session.authenticated
                    ? 'Your session is managed by WorkOS AuthKit with a sealed cookie on the API.'
                    : 'Use the hosted WorkOS flow to sign in or create an account.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-space-sm">
              {session.authenticated ? (
                <Button disabled={isSigningOut} onClick={handleSignOut} variant="primary">
                  {isSigningOut ? 'Signing out...' : 'Sign out'}
                </Button>
              ) : (
                <>
                  <Button asChild>
                    <a href={getLoginUrl('/')}>Sign in</a>
                  </Button>
                  <Button asChild variant="secondary">
                    <a href={getSignUpUrl('/')}>Sign up</a>
                  </Button>
                </>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </section>
  )
}

export function HomePage() {
  const { session } = useLoaderData() as Awaited<ReturnType<typeof homePageLoader>>

  return <HomePageView session={session} />
}
