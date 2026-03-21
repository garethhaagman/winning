import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

type DialogProps = {
  description?: string
  title: string
  trigger: ReactNode
  children: ReactNode
}

export function Dialog({ children, description, title, trigger }: DialogProps) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-page/80 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 w-[min(32rem,calc(100%-2*var(--space-page-x)))] -translate-x-1/2 -translate-y-1/2 rounded-dialog border border-border bg-surface p-space-card shadow-overlay'
          )}
        >
          <div className="mb-space-lg flex items-start justify-between gap-space-md">
            <div>
              <DialogPrimitive.Title className="text-2xl font-medium text-foreground">
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-space-xs text-secondary">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close className="rounded-control border border-border p-space-xs text-secondary transition hover:border-surfaceAlt hover:text-foreground">
              <X size={18} />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
