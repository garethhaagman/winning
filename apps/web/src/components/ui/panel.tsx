import type { ReactNode } from 'react'

type PanelProps = {
  eyebrow: string
  title: string
  children: ReactNode
}

export function Panel({ eyebrow, title, children }: PanelProps) {
  return (
    <article className="rounded-3xl border border-border bg-surface/70 p-6">
      <p className="text-sm text-muted">{eyebrow}</p>
      <h3 className="mt-2 text-2xl font-medium text-foreground">{title}</h3>
      <div className="mt-3 text-secondary">{children}</div>
    </article>
  )
}
