import type { Meta, StoryObj } from '@storybook/react-vite'

import { RouteErrorState } from './route-error-state'

const meta = {
  title: 'UI/RouteErrorState',
  component: RouteErrorState,
  args: {
    message: 'Route GET /api/integrations/github/live-repositories was not found',
  },
} satisfies Meta<typeof RouteErrorState>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
