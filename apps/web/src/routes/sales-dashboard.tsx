import type { AuthUser } from '@winning/types'

type SalesDashboardProps = {
  user: AuthUser
}

export function SalesDashboard({ user }: SalesDashboardProps) {
  return (
    <section className="flex flex-1 flex-col py-space-page-y">
      <div>
        <h1 className="text-3xl font-medium text-foreground">
          Welcome back, {user.firstName ?? user.email}
        </h1>
        <p className="mt-space-xs text-sm text-secondary">
          Your sales dashboard is ready.
        </p>
      </div>
    </section>
  )
}
