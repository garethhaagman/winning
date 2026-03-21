import type { Meta, StoryObj } from '@storybook/react-vite'

import { Panel } from './panel'

const meta = {
  title: 'UI/Panel',
  component: Panel,
  args: {
    eyebrow: 'Frontend',
    title: 'React Router',
    children:
      'Route loaders own data fetching and parse API responses with shared schemas.',
  },
} satisfies Meta<typeof Panel>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
