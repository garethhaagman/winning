import type { ApiHealthResponse } from '@winning/shared-types'
import { useEffect, useState } from 'react'

function App() {
  const [health, setHealth] = useState<ApiHealthResponse | null>(null)

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

    fetch(`${apiUrl}/api/health`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Unable to reach API')
        }

        return (await response.json()) as ApiHealthResponse
      })
      .then(setHealth)
      .catch(() => {
        setHealth(null)
      })
  }, [])

  return (
    <main className="min-h-screen bg-stone-950 text-stone-100">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-6 py-16">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-amber-300">
            Winning Monorepo Starter
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Bun workspace with Vite, React, Express, Prisma, Docker, and shared
            types.
          </h1>
          <p className="max-w-2xl text-lg text-stone-300">
            Start the frontend and backend independently during development, or
            bring up the full stack with Docker Compose on the `winning`
            network.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6">
            <p className="text-sm text-stone-400">Frontend</p>
            <h2 className="mt-2 text-2xl font-medium text-white">`apps/web`</h2>
            <p className="mt-3 text-stone-300">
              React 19, Vite, Tailwind CSS, and Prettier.
            </p>
          </article>

          <article className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6">
            <p className="text-sm text-stone-400">Backend</p>
            <h2 className="mt-2 text-2xl font-medium text-white">`apps/api`</h2>
            <p className="mt-3 text-stone-300">
              Express with Prisma ORM and PostgreSQL-ready Docker wiring.
            </p>
          </article>

          <article className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6">
            <p className="text-sm text-stone-400">Shared</p>
            <h2 className="mt-2 text-2xl font-medium text-white">
              `packages/shared-types`
            </h2>
            <p className="mt-3 text-stone-300">
              Common API contracts shared between frontend and backend.
            </p>
          </article>
        </div>

        <div className="rounded-3xl border border-emerald-400/30 bg-emerald-400/10 p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-emerald-300">
            API Status
          </p>
          <p className="mt-3 text-lg text-stone-100">
            {health
              ? `Connected to ${health.service} at ${new Date(
                  health.timestamp
                ).toLocaleString()}`
              : 'API not responding yet. Start apps/api or docker compose to connect.'}
          </p>
          {health ? (
            <p className="mt-2 text-sm text-stone-300">
              {health.database.ok
                ? health.database.message
                : `API is up, but ${health.database.message.toLowerCase()}.`}
            </p>
          ) : null}
        </div>
      </section>
    </main>
  )
}

export default App
