import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stepper } from './stepper'

const meta = {
  title: 'UI/Stepper',
  component: Stepper,
} satisfies Meta<typeof Stepper>

export default meta

type Story = StoryObj<typeof meta>

const threeSteps = [
  { label: 'GitHub' },
  { label: 'Linear' },
  { label: 'Slack' },
]

export const FirstStep: Story = {
  args: {
    steps: threeSteps,
    currentStep: 0,
  },
}

export const MiddleStep: Story = {
  args: {
    steps: threeSteps,
    currentStep: 1,
  },
}

export const LastStep: Story = {
  args: {
    steps: threeSteps,
    currentStep: 2,
  },
}

export const AllComplete: Story = {
  args: {
    steps: threeSteps,
    currentStep: 3,
  },
}

export const TwoSteps: Story = {
  args: {
    steps: [{ label: 'Granola' }, { label: 'Slack' }],
    currentStep: 0,
  },
}
