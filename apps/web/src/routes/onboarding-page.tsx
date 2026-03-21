import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import type { UserRole } from '@winning/types'
import { Button } from '../components/ui/button'
import { RoleCard } from '../components/ui/role-card'
import { completeOnboarding } from '../lib/api-client'

export function OnboardingPage() {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleContinue() {
    if (!selectedRole) return

    try {
      setIsSubmitting(true)
      setError(null)
      await completeOnboarding(selectedRole)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="flex flex-1 items-center justify-center px-space-page-x py-space-page-y">
      <div className="w-full max-w-4xl overflow-hidden rounded-dialog border border-border bg-surface shadow-overlay">
        <div className="grid min-h-96 md:grid-cols-5">
          {/* Left brand panel */}
          <div className="relative hidden border-r border-border bg-surfaceAlt p-space-lg md:col-span-2 md:flex md:flex-col md:justify-between">
            <div
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                background:
                  'radial-gradient(circle at bottom left, var(--color-accent), transparent 60%)',
              }}
            />

            <span className="relative text-sm font-bold tracking-tight text-foreground">
              Legendary
            </span>

            <div className="relative">
              <p className="text-xs font-medium uppercase tracking-widest text-muted">
                : Onboarding :
              </p>
              <h2 className="mt-space-xs text-2xl font-medium text-foreground">
                Tell us about{' '}
                <em className="font-display not-italic">yourself</em>
              </h2>
              <p className="mt-space-xs text-sm text-secondary">
                We'll tailor your experience.
              </p>
            </div>
          </div>

          {/* Right selection panel */}
          <div className="flex flex-col justify-center p-space-xl md:col-span-3">
            <p className="text-xs font-medium uppercase tracking-widest text-muted">
              : Your Role :
            </p>
            <h1 className="mt-space-xs text-3xl font-medium text-foreground">
              What do you do?
            </h1>
            <p className="mt-space-sm text-sm text-secondary">
              Select the role that best describes your work.
            </p>

            <div className="mt-space-lg grid grid-cols-2 gap-space-md">
              <RoleCard
                role="sales"
                selected={selectedRole === 'sales'}
                onSelect={setSelectedRole}
              />
              <RoleCard
                role="engineering"
                selected={selectedRole === 'engineering'}
                onSelect={setSelectedRole}
              />
            </div>

            {error && (
              <p className="mt-space-sm text-sm text-danger">{error}</p>
            )}

            <div className="mt-space-lg">
              <Button
                className="w-full"
                disabled={!selectedRole || isSubmitting}
                onClick={handleContinue}
                variant="primary"
              >
                {isSubmitting ? 'Saving...' : 'Continue'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
