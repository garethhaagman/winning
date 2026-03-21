import { useState } from 'react'
import { useLoaderData } from 'react-router-dom'

import type { AuthSession } from '@winning/types'
import { Button } from '../components/ui/button'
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
    <section className="flex flex-1 items-center justify-center px-space-page-x py-space-page-y">
      <div className="w-full max-w-4xl overflow-hidden rounded-dialog border border-border bg-surface shadow-overlay">
        <div className="grid min-h-96 md:grid-cols-5">
          {/* Left brand panel */}
          <div className="relative hidden border-r border-border bg-surfaceAlt p-space-lg md:col-span-2 md:flex md:flex-col md:justify-between">
            <div
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                background:
                  'radial-gradient(circle at bottom left, var(--color-accent), transparent 60%)',
              }}
            />

            <span className="relative text-sm font-bold tracking-tight text-foreground">
              Legendary
            </span>

            <div className="relative">
              <p className="text-xs font-medium uppercase tracking-widest text-muted">
                : Platform :
              </p>
              <h2 className="mt-space-xs text-2xl font-medium text-foreground">
                Your{' '}
                <em className="font-display not-italic">competitive</em> edge
              </h2>
              <p className="mt-space-xs text-sm text-secondary">
                Strategy meets execution.
              </p>
            </div>
          </div>

          {/* Right auth panel */}
          <div className="flex flex-col justify-center p-space-xl md:col-span-3">
            <p className="text-xs font-medium uppercase tracking-widest text-muted">
              : Account :
            </p>

            {user ? (
              <>
                <h1 className="mt-space-xs text-3xl font-medium text-foreground">
                  Welcome back
                </h1>
                <p className="mt-space-sm text-sm text-secondary">
                  Signed in as {user.email}
                </p>
                <div className="mt-space-lg">
                  <Button
                    className="w-full"
                    disabled={isSigningOut}
                    onClick={handleSignOut}
                    variant="primary"
                  >
                    {isSigningOut ? 'Signing out...' : 'Sign out'}
                  </Button>
                </div>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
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
