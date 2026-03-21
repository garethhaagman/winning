import type { Meta, StoryObj } from '@storybook/react-vite'

import { Header } from './header'

const meta = {
  title: 'UI/Header',
  component: Header,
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
