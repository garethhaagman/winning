import type { Meta, StoryObj } from '@storybook/react-vite'

import { ErrorState } from './route-error-state'

const meta = {
  title: 'UI/ErrorState',
  component: ErrorState,
  args: {
    code: 500,
    message: 'Route GET /api/integrations/github/live-repositories was not found',
  },
} satisfies Meta<typeof ErrorState>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NotFound: Story = {
  args: {
    code: 404,
    message: 'Page not found',
  },
}
