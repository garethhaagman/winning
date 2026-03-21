import type { Meta, StoryObj } from '@storybook/react-vite'

import { RoleCard } from './role-card'

const meta = {
  title: 'UI/RoleCard',
  component: RoleCard,
  args: {
    role: 'sales',
    selected: false,
    onSelect: () => {},
  },
} satisfies Meta<typeof RoleCard>

export default meta

type Story = StoryObj<typeof meta>

export const Sales: Story = {}

export const Engineering: Story = {
  args: {
    role: 'engineering',
  },
}

export const Selected: Story = {
  args: {
    selected: true,
  },
}
