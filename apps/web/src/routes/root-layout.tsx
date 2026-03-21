import { NavLink, Outlet } from 'react-router-dom'

export function RootLayout() {
  return (
    <main className="min-h-screen bg-page text-foreground">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10">
        <header className="mb-12 flex items-center justify-between gap-6 border-b border-border pb-6">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-accent">
              Winning Monorepo Starter
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Opinionated full-stack Bun workspace
            </h1>
          </div>

          <nav className="flex items-center gap-3 text-sm text-secondary">
            <NavLink
              className={({ isActive }) =>
                `rounded-full px-4 py-2 transition ${
                  isActive
                    ? 'bg-accent text-accent-foreground'
                    : 'border border-border bg-surface hover:border-surfaceAlt'
                }`
              }
              to="/"
            >
              Overview
            </NavLink>
          </nav>
        </header>

        <Outlet />
      </div>
    </main>
  )
}
