import { Outlet, useLoaderData } from 'react-router-dom'

import type { AuthSession } from '@winning/types'
import { Header } from '../components/ui/header'
import { RoleSelectionOverlay } from './role-selection-overlay'
import { rootLayoutLoader } from './root-layout-loader'

export function RootLayout() {
  const { session } = useLoaderData() as Awaited<
    ReturnType<typeof rootLayoutLoader>
  >

  if (session.authenticated && !session.role) {
    return <RoleSelectionOverlay session={session as AuthSession} />
  }

  if (!session.authenticated) {
    return (
      <main className="min-h-screen bg-page text-foreground">
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-space-page-x">
          <Outlet />
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-page text-foreground">
      <Header user={session.user} />
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-space-page-x pt-space-header">
        <Outlet />
      </div>
    </main>
  )
}
