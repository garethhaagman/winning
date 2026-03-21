import { Outlet } from 'react-router-dom'

export function RootLayout() {
  return (
    <main className="min-h-screen bg-page text-foreground">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-space-page-x py-space-page-y">
        <Outlet />
      </div>
    </main>
  )
}
