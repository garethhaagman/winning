import { Check } from '@phosphor-icons/react'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'

import { cn } from '../../lib/cn'
import { Button } from './button'

type IntegrationCardProps = {
  name: string
  description: string
  icon: PhosphorIcon
  connected: boolean
  onConnect: () => void
}

export function IntegrationCard({
  name,
  description,
  icon: Icon,
  connected,
  onConnect,
}: IntegrationCardProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-space-lg rounded-panel border p-space-lg transition',
        connected
          ? 'border-accent/30 bg-accent/5'
          : 'border-border bg-surface'
      )}
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-surfaceAlt">
        <Icon size={24} weight="regular" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{name}</p>
        <p className="mt-space-2xs text-xs text-muted">{description}</p>
      </div>
      {connected ? (
        <div className="flex shrink-0 items-center gap-space-xs text-sm font-medium text-accent">
          <Check size={16} weight="bold" />
          Connected
        </div>
      ) : (
        <Button variant="secondary" size="sm" onClick={onConnect}>
          Connect
        </Button>
      )}
    </div>
  )
}
