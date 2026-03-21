import { cva } from 'class-variance-authority'
import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

type PanelProps = {
  eyebrow: string
  title: string
  children: ReactNode
}

const panelVariants = cva(
  'rounded-panel border border-border bg-surface p-space-card shadow-surface'
)

export function Panel({ eyebrow, title, children }: PanelProps) {
  return (
    <article className={cn(panelVariants())}>
      <p className="text-xs font-medium uppercase tracking-widest text-muted">
        {eyebrow}
      </p>
      <h3 className="mt-space-xs text-2xl font-medium text-foreground">
        {title}
      </h3>
      <div className="mt-space-sm text-secondary">{children}</div>
    </article>
  )
}
