import { Check } from '@phosphor-icons/react'
import { Fragment } from 'react'

import { cn } from '../../lib/cn'

type Step = {
  label: string
}

type StepperProps = {
  steps: Step[]
  currentStep: number
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <nav aria-label="Onboarding progress" className="flex items-start">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep
        const isActive = index === currentStep
        const isLast = index === steps.length - 1

        return (
          <Fragment key={step.label}>
            <div className="flex flex-col items-center gap-space-xs">
              <div
                className={cn(
                  'flex size-8 items-center justify-center rounded-pill text-xs font-semibold transition',
                  isCompleted && 'bg-accent text-accentForeground',
                  isActive && 'border-2 border-accent text-accent',
                  !isCompleted && !isActive && 'border border-border text-muted'
                )}
              >
                {isCompleted ? (
                  <Check size={14} weight="bold" />
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={cn(
                  'max-w-20 text-center text-xs',
                  isActive || isCompleted
                    ? 'font-medium text-foreground'
                    : 'text-muted'
                )}
              >
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div
                className={cn(
                  'mt-space-md h-px min-w-8 flex-1',
                  isCompleted ? 'bg-accent' : 'bg-border'
                )}
              />
            )}
          </Fragment>
        )
      })}
    </nav>
  )
}
