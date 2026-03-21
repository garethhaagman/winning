import { Notebook, SlackLogo } from '@phosphor-icons/react'

import type { AuthUser } from '@winning/types'
import { IntegrationCard } from '../components/ui/integration-card'

type SalesDashboardProps = {
  user: AuthUser
}

export function SalesDashboard({ user }: SalesDashboardProps) {
  return (
    <section className="flex flex-1 flex-col py-space-page-y">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          : Sales Dashboard :
        </p>
        <h1 className="mt-space-xs text-3xl font-medium text-foreground">
          Welcome back, {user.firstName ?? user.email}
        </h1>
        <p className="mt-space-xs text-sm text-secondary">
          Manage your integrations and track your pipeline.
        </p>
      </div>

      <div className="mt-space-xl">
        <h2 className="text-sm font-medium text-foreground">
          Your Integrations
        </h2>
        <div className="mt-space-sm flex flex-col gap-space-sm">
          <IntegrationCard
            name="Granola"
            description="AI-powered meeting notes and insights."
            icon={Notebook}
            connected={false}
            onConnect={() => {}}
          />
          <IntegrationCard
            name="Slack"
            description="Team communication and notifications."
            icon={SlackLogo}
            connected={false}
            onConnect={() => {}}
          />
        </div>
      </div>
    </section>
  )
}
