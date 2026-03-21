import type { AuthUser } from '@winning/types'

type EngineeringDashboardProps = {
  user: AuthUser
}

export function EngineeringDashboard({ user }: EngineeringDashboardProps) {
  return (
    <section className="flex flex-1 flex-col py-space-page-y">
      <div>
        <h1 className="text-3xl font-medium text-foreground">
          Welcome back, {user.firstName ?? user.email}
        </h1>
        <p className="mt-space-xs text-sm text-secondary">
          Your engineering dashboard is ready.
        </p>
      </div>
    </section>
  )
}
