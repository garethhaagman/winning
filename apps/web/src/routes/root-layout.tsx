import { Outlet, useLoaderData } from 'react-router-dom'

import { Header } from '../components/ui/header'
import { rootLayoutLoader } from './root-layout-loader'

export function RootLayout() {
  const { session } = useLoaderData() as Awaited<
    ReturnType<typeof rootLayoutLoader>
  >

  return (
    <main className="min-h-screen bg-page text-foreground">
      <Header user={session.user} />
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-space-page-x pt-space-header">
        <Outlet />
      </div>
    </main>
  )
}
