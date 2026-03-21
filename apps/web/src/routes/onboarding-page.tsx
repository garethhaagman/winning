import {
  GithubLogo,
  Kanban,
  Notebook,
  SlackLogo,
} from '@phosphor-icons/react'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import type { UserRole } from '@winning/types'
import { Button } from '../components/ui/button'
import { IntegrationCard } from '../components/ui/integration-card'
import { RoleCard } from '../components/ui/role-card'
import { Stepper } from '../components/ui/stepper'
import { completeOnboarding } from '../lib/api-client'

type Integration = {
  id: string
  name: string
  description: string
  icon: PhosphorIcon
}

const salesIntegrations: Integration[] = [
  {
    id: 'granola',
    name: 'Granola',
    description: 'AI-powered meeting notes and insights.',
    icon: Notebook,
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Team communication and notifications.',
    icon: SlackLogo,
  },
]

const engineeringIntegrations: Integration[] = [
  {
    id: 'github',
    name: 'GitHub',
    description: 'Code repositories and version control.',
    icon: GithubLogo,
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Issue tracking and project management.',
    icon: Kanban,
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Team communication and notifications.',
    icon: SlackLogo,
  },
]

export function OnboardingPage() {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)
  const [phase, setPhase] = useState<'role' | 'integrations'>('role')
  const [currentStep, setCurrentStep] = useState(0)
  const [connectedIntegrations, setConnectedIntegrations] = useState<
    Set<string>
  >(new Set())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const integrations =
    selectedRole === 'sales' ? salesIntegrations : engineeringIntegrations

  function handleRoleContinue() {
    if (!selectedRole) return
    setPhase('integrations')
  }

  function handleConnect(id: string) {
    setConnectedIntegrations((prev) => new Set(prev).add(id))
  }

  async function handleIntegrationContinue() {
    const isLastStep = currentStep === integrations.length - 1

    if (isLastStep) {
      try {
        setIsSubmitting(true)
        setError(null)
        await completeOnboarding(selectedRole!)
        navigate('/', { replace: true })
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong'
        )
      } finally {
        setIsSubmitting(false)
      }
    } else {
      setCurrentStep((prev) => prev + 1)
    }
  }

  if (phase === 'role') {
    return (
      <section className="flex flex-1 items-center justify-center px-space-page-x py-space-page-y">
        <div className="w-full max-w-lg overflow-hidden rounded-dialog border border-border bg-surfaceAlt p-space-xl shadow-overlay">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            : Onboarding :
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
              disabled={!selectedRole}
              onClick={handleRoleContinue}
              variant="primary"
            >
              Continue
            </Button>
          </div>
        </div>
      </section>
    )
  }

  const integration = integrations[currentStep]
  const isConnected = connectedIntegrations.has(integration.id)
  const isLastStep = currentStep === integrations.length - 1
  const stepperSteps = integrations.map((i) => ({ label: i.name }))

  return (
    <section className="flex flex-1 items-center justify-center px-space-page-x py-space-page-y">
      <div className="w-full max-w-lg overflow-hidden rounded-dialog border border-border bg-surfaceAlt p-space-xl shadow-overlay">
        <div className="mb-space-xl">
          <Stepper steps={stepperSteps} currentStep={currentStep} />
        </div>

        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          : Step {currentStep + 1} of {integrations.length} :
        </p>
        <h2 className="mt-space-xs text-2xl font-medium text-foreground">
          Connect to {integration.name}
        </h2>
        <p className="mt-space-sm text-sm text-secondary">
          Link your {integration.name} account to get the most out of
          Legendary.
        </p>

        <div className="mt-space-lg">
          <IntegrationCard
            name={integration.name}
            description={integration.description}
            icon={integration.icon}
            connected={isConnected}
            onConnect={() => handleConnect(integration.id)}
          />
        </div>

        {error && (
          <p className="mt-space-sm text-sm text-danger">{error}</p>
        )}

        <div className="mt-space-lg">
          <Button
            className="w-full"
            disabled={isSubmitting}
            onClick={handleIntegrationContinue}
            variant="primary"
          >
            {isSubmitting
              ? 'Finishing...'
              : isLastStep
                ? 'Complete setup'
                : 'Continue'}
          </Button>
        </div>
      </div>
    </section>
  )
}
