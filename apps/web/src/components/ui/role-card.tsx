import { Briefcase, Code } from '@phosphor-icons/react'
import { cva } from 'class-variance-authority'

import type { UserRole } from '@winning/types'
import { cn } from '../../lib/cn'

const roleCardVariants = cva(
  'flex cursor-pointer flex-col items-center gap-space-sm rounded-panel border p-space-lg text-center transition',
  {
    variants: {
      selected: {
        true: 'border-accent bg-accent/10 text-foreground',
        false:
          'border-border bg-surface text-secondary hover:border-secondary/40 hover:text-foreground',
      },
    },
    defaultVariants: {
      selected: false,
    },
  }
)

type RoleCardProps = {
  role: UserRole
  selected: boolean
  onSelect: (role: UserRole) => void
}

const roleConfig = {
  sales: {
    icon: Briefcase,
    label: 'Sales',
    description: 'Close deals and manage customer relationships.',
  },
  engineering: {
    icon: Code,
    label: 'Engineering',
    description: 'Build and ship product features.',
  },
}

export function RoleCard({ role, selected, onSelect }: RoleCardProps) {
  const config = roleConfig[role]
  const Icon = config.icon

  return (
    <button
      type="button"
      className={cn(roleCardVariants({ selected }))}
      onClick={() => onSelect(role)}
      aria-pressed={selected}
    >
      <Icon size={32} weight={selected ? 'fill' : 'regular'} />
      <span className="text-lg font-medium">{config.label}</span>
      <span className="text-sm text-secondary">{config.description}</span>
    </button>
  )
}
