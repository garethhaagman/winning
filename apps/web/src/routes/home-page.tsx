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

  const user = session.authenticated ? session.user : null

  return (
    <section className="flex flex-1 items-center justify-center py-space-page-y">
      <div className="w-full max-w-md">
        <Panel
          eyebrow=": Account :"
          title={
            user
              ? `Welcome back, ${user.firstName ?? user.email}`
              : 'Sign in'
          }
        >
          <div className="flex flex-col gap-space-md">
            {user ? (
              <>
                <p className="text-sm text-secondary">
                  Signed in as {user.email}
                </p>
                <Button disabled={isSigningOut} onClick={handleSignOut} variant="primary">
                  {isSigningOut ? 'Signing out...' : 'Sign out'}
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm text-secondary">
                  Sign in or create an account to get started.
                </p>
                <div className="flex flex-wrap gap-space-sm">
                  <Button asChild>
                    <a href={getLoginUrl('/')}>Sign in</a>
                  </Button>
                  <Button asChild variant="secondary">
                    <a href={getSignUpUrl('/')}>Sign up</a>
                  </Button>
                </div>
              </>
            )}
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
