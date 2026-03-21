import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'

import { Header } from './header'

const meta = {
  title: 'UI/Header',
  component: Header,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof Header>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Authenticated: Story = {
  args: {
    user: {
      id: 'user_123',
      email: 'user@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      profilePictureUrl: null,
    },
  },
}
