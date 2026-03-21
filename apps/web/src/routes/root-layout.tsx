import { NavLink, Outlet } from 'react-router-dom'

export function RootLayout() {
  return (
    <main className="min-h-screen bg-stone-950 text-stone-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10">
        <header className="mb-12 flex items-center justify-between gap-6 border-b border-stone-800 pb-6">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-amber-300">
              Winning Monorepo Starter
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Opinionated full-stack Bun workspace
            </h1>
          </div>

          <nav className="flex items-center gap-3 text-sm text-stone-300">
            <NavLink
              className={({ isActive }) =>
                `rounded-full px-4 py-2 transition ${
                  isActive
                    ? 'bg-amber-400 text-stone-950'
                    : 'border border-stone-800 bg-stone-900 hover:border-stone-700'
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
