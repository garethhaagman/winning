import { Outlet } from 'react-router-dom'

import { Header } from '../components/ui/header'

export function RootLayout() {
  return (
    <main className="min-h-screen bg-page text-foreground">
      <Header />
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-space-page-x pt-space-header">
        <Outlet />
      </div>
    </main>
  )
}
