import type { LoaderFunctionArgs } from 'react-router-dom'
import { useLoaderData } from 'react-router-dom'

import type { ApiHealth } from '@winning/types'
import { Panel } from '../components/ui/panel'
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
        <h2 className="max-w-4xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
          React Router, shared Zod contracts, structured Express services, and
          Docker-ready local infrastructure.
        </h2>
        <p className="max-w-2xl text-lg text-secondary">
          The repo now has routing, a route-controller-service-repository API
          structure, runtime-safe API parsing, standard envelopes, Redis, and a
          Vitest baseline on both sides.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Panel eyebrow="Frontend" title="React Router">
          <p>
            Route loaders own data fetching and parse API responses with shared
            schemas.
          </p>
        </Panel>

        <Panel eyebrow="Backend" title="Service Boundaries">
          <p>
            Controllers stay thin while services and repositories own behavior
            and infrastructure access.
          </p>
        </Panel>

        <Panel eyebrow="Contracts" title="Shared Zod">
          <p>
            Common runtime schemas define envelopes and health responses across
            both apps.
          </p>
        </Panel>
      </div>

      <section className="rounded-3xl border border-success/30 bg-success/10 p-6">
        <p className="text-sm uppercase tracking-[0.2em] text-success">
          API Status
        </p>
        {health ? (
          <div className="mt-3 space-y-2 text-foreground">
            <p className="text-lg">
              Connected to {health.service} at{' '}
              {new Date(health.timestamp).toLocaleString()}.
            </p>
            <p className="text-sm text-secondary">
              Database: {health.database.message}
            </p>
            <p className="text-sm text-secondary">
              Redis: {health.redis.message}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-lg text-foreground">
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
