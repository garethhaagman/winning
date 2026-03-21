import type { LoaderFunctionArgs } from 'react-router-dom'
import { useLoaderData } from 'react-router-dom'

import type { ApiHealth } from '@winning/shared-types'
import { fetchApiHealth } from '../lib/api-client'

export async function homePageLoader(_args: LoaderFunctionArgs) {
  try {
    const health = await fetchApiHealth()
    return { health, error: null as string | null }
  } catch (error) {
    return {
      health: null,
      error: error instanceof Error ? error.message : 'Unable to reach API',
    }
  }
}

type HomePageViewProps = {
  health: ApiHealth | null
  error: string | null
}

export function HomePageView({ health, error }: HomePageViewProps) {
  return (
    <section className="flex flex-1 flex-col justify-center gap-10 pb-10">
      <div className="space-y-4">
        <h2 className="max-w-4xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
          React Router, shared Zod contracts, structured Express services, and
          Docker-ready local infrastructure.
        </h2>
        <p className="max-w-2xl text-lg text-stone-300">
          The repo now has routing, a route-controller-service-repository API
          structure, runtime-safe API parsing, standard envelopes, Redis, and a
          Vitest baseline on both sides.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6">
          <p className="text-sm text-stone-400">Frontend</p>
          <h3 className="mt-2 text-2xl font-medium text-white">React Router</h3>
          <p className="mt-3 text-stone-300">
            Route loaders own data fetching and parse API responses with shared
            schemas.
          </p>
        </article>

        <article className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6">
          <p className="text-sm text-stone-400">Backend</p>
          <h3 className="mt-2 text-2xl font-medium text-white">
            Service Boundaries
          </h3>
          <p className="mt-3 text-stone-300">
            Controllers stay thin while services and repositories own behavior
            and infrastructure access.
          </p>
        </article>

        <article className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6">
          <p className="text-sm text-stone-400">Contracts</p>
          <h3 className="mt-2 text-2xl font-medium text-white">Shared Zod</h3>
          <p className="mt-3 text-stone-300">
            Common runtime schemas define envelopes and health responses across
            both apps.
          </p>
        </article>
      </div>

      <section className="rounded-3xl border border-emerald-400/30 bg-emerald-400/10 p-6">
        <p className="text-sm uppercase tracking-[0.2em] text-emerald-300">
          API Status
        </p>
        {health ? (
          <div className="mt-3 space-y-2 text-stone-100">
            <p className="text-lg">
              Connected to {health.service} at{' '}
              {new Date(health.timestamp).toLocaleString()}.
            </p>
            <p className="text-sm text-stone-300">
              Database: {health.database.message}
            </p>
            <p className="text-sm text-stone-300">
              Redis: {health.redis.message}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-lg text-stone-100">
            {error ?? 'API not responding yet.'}
          </p>
        )}
      </section>
    </section>
  )
}

export function HomePage() {
  const { health, error } = useLoaderData() as Awaited<
    ReturnType<typeof homePageLoader>
  >

  return <HomePageView error={error} health={health} />
}
