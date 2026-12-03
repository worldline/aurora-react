import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from './index'

const meta = {
  title: 'components/Badge',
  component: Badge,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    type: { table: { category: 'Appearance' } },
    emphasis: { table: { category: 'Appearance' } },
    count: { table: { category: 'Content' } },
    maxCount: { table: { category: 'Content' } },
  },
} satisfies Meta<typeof Badge>

export default meta

type Story = StoryObj<typeof meta>

export const Dot: Story = {
  args: {
    type: 'dot',
    emphasis: 'data-primary',
    'aria-label': 'New notifications',
    role: 'img',
  },
}

export const Count: Story = {
  args: {
    type: 'count',
    emphasis: 'data-primary',
    count: 12,
  },
}

export const CountOverflow: Story = {
  args: {
    type: 'count',
    emphasis: 'data-primary',
    count: 1500,
  },
}

export const High: Story = {
  args: { type: 'count', emphasis: 'high', count: 5 },
}

export const Low: Story = {
  args: { type: 'count', emphasis: 'low', count: 5 },
}

export const DataSecondary: Story = {
  args: { type: 'count', emphasis: 'data-secondary', count: 5 },
}

export const DataTertiary: Story = {
  args: { type: 'count', emphasis: 'data-tertiary', count: 5 },
}

export const DataQuaternary: Story = {
  args: { type: 'count', emphasis: 'data-quaternary', count: 5 },
}

export const DataPast: Story = {
  args: { type: 'count', emphasis: 'data-past', count: 5 },
}
