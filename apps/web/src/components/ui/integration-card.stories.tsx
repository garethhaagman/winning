import { GithubLogo } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { IntegrationCard } from './integration-card'

const meta = {
  title: 'UI/IntegrationCard',
  component: IntegrationCard,
} satisfies Meta<typeof IntegrationCard>

export default meta

type Story = StoryObj<typeof meta>

export const Disconnected: Story = {
  args: {
    name: 'GitHub',
    description: 'Code repositories and version control.',
    icon: GithubLogo,
    connected: false,
    onConnect: () => {},
  },
}

export const Connected: Story = {
  args: {
    name: 'GitHub',
    description: 'Code repositories and version control.',
    icon: GithubLogo,
    connected: true,
    onConnect: () => {},
  },
}
