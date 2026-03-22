import {
  GithubLogo,
  Kanban,
  Notebook,
  SlackLogo,
} from '@phosphor-icons/react'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'

import type { AuthSession, UserRole } from '@winning/types'
import { Button } from '../components/ui/button'
import { IntegrationCard } from '../components/ui/integration-card'
import { RoleCard } from '../components/ui/role-card'
import { Stepper } from '../components/ui/stepper'
import {
  getGitHubConnectUrl,
  getLinearConnectUrl,
  getSlackConnectUrl,
  updateRole,
} from '../lib/api-client'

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

const onboardingStorageKey = 'winning-onboarding-state'

type RoleSelectionOverlayProps = {
  session: AuthSession
}

type StoredOnboardingState = {
  selectedRole: UserRole | null
  phase: 'role' | 'integrations'
  currentStep: number
  connectedIntegrations: string[]
}

function loadStoredOnboardingState(): StoredOnboardingState | null {
  if (typeof window === 'undefined') {
    return null
  }

  const raw = window.sessionStorage.getItem(onboardingStorageKey)

  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as StoredOnboardingState
  } catch {
    return null
  }
}

function clearStoredOnboardingState() {
  if (typeof window === 'undefined') {
    return
  }

  window.sessionStorage.removeItem(onboardingStorageKey)
}

export function RoleSelectionOverlay({ session }: RoleSelectionOverlayProps) {
  const storedState = loadStoredOnboardingState()
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(
    storedState?.selectedRole ?? null
  )
  const [phase, setPhase] = useState<'role' | 'integrations'>(
    storedState?.phase ?? 'role'
  )
  const [currentStep, setCurrentStep] = useState(storedState?.currentStep ?? 0)
  const [connectedIntegrations, setConnectedIntegrations] = useState<
    Set<string>
  >(new Set(storedState?.connectedIntegrations ?? []))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const integrations =
    selectedRole === 'sales' ? salesIntegrations : engineeringIntegrations

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.sessionStorage.setItem(
      onboardingStorageKey,
      JSON.stringify({
        selectedRole,
        phase,
        currentStep,
        connectedIntegrations: [...connectedIntegrations],
      } satisfies StoredOnboardingState)
    )
  }, [connectedIntegrations, currentStep, phase, selectedRole])

  function handleRoleContinue() {
    if (!selectedRole) return
    setPhase('integrations')
  }

  function handleConnect(id: string) {
    if (id === 'github') {
      window.location.href = getGitHubConnectUrl('/')
      return
    }

    if (id === 'slack') {
      window.location.href = getSlackConnectUrl('/')
      return
    }

    if (id === 'linear') {
      window.location.href = getLinearConnectUrl('/')
      return
    }

    setConnectedIntegrations((prev) => new Set(prev).add(id))
  }

  async function handleIntegrationContinue() {
    const isLastStep = currentStep === integrations.length - 1

    if (isLastStep) {
      try {
        setIsSubmitting(true)
        setError(null)
        await updateRole(selectedRole)
        clearStoredOnboardingState()
        window.location.href = '/'
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong'
        )
        setIsSubmitting(false)
      }
    } else {
      setCurrentStep((prev) => prev + 1)
    }
  }

  if (phase === 'role') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page px-space-page-x text-foreground">
        <div className="w-full max-w-lg">
          <h1 className="text-3xl font-medium text-foreground">
            What do you do?
          </h1>
          <p className="mt-space-sm text-sm text-secondary">
            Select the role that best describes your work.
          </p>

          <div className="mt-space-xl grid grid-cols-2 gap-space-md">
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
      </main>
    )
  }

  const persistedConnectedIntegrations = new Set<string>([
    ...(session.integrations.github ? ['github'] : []),
    ...(session.integrations.slack ? ['slack'] : []),
    ...(session.integrations.linear ? ['linear'] : []),
  ])
  const integration = integrations[currentStep]
  const isConnected =
    connectedIntegrations.has(integration.id) ||
    persistedConnectedIntegrations.has(integration.id)
  const isLastStep = currentStep === integrations.length - 1
  const stepperSteps = integrations.map((i) => ({ label: i.name }))

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-space-page-x text-foreground">
      <div className="w-full max-w-lg">
        <div className="mb-space-xl">
          <Stepper steps={stepperSteps} currentStep={currentStep} />
        </div>

        <h2 className="text-2xl font-medium text-foreground">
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
                ? selectedRole === 'engineering'
                  ? 'Start building'
                  : 'Start closing'
                : 'Continue'}
          </Button>
        </div>
      </div>
    </main>
  )
}
