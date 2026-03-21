import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Dialog } from './dialog'

const meta = {
  title: 'UI/Dialog',
  component: Dialog,
  args: {
    title: 'Design system dialog',
    description: 'Accessible modal primitive built on Radix Dialog.',
    trigger: <Button>Open dialog</Button>,
    children: (
      <div className="space-y-space-md text-secondary">
        <p>Use this for confirmations, detail views, and focused tasks.</p>
        <Button variant="secondary">Secondary action</Button>
      </div>
    ),
  },
} satisfies Meta<typeof Dialog>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
