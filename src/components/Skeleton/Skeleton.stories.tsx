import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { Button } from '@/components/Button'
import { Typography } from '@/components/Typography'

import { Skeleton } from './Skeleton'

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
  },
  args: {
    type: 'rectangle',
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['circle', 'rectangle', 'text', 'list-item', 'avatar-text'],
      table: { category: 'Appearance' },
    },
    width: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    height: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    className: {
      table: { category: 'Appearance' },
    },
  },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof Skeleton>

export const Default: Story = {}

export const Circle: Story = {
  args: { type: 'circle' },
}

export const Rectangle: Story = {
  args: { type: 'rectangle' },
}

export const Text: Story = {
  args: { type: 'text' },
}

export const ListItem: Story = {
  args: { type: 'list-item' },
}

export const AvatarText: Story = {
  args: { type: 'avatar-text' },
}

export const CustomSize: Story = {
  args: { type: 'rectangle', width: 280, height: 120 },
}

export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Skeleton type="circle" />
      <Skeleton type="rectangle" />
      <Skeleton type="text" />
      <Skeleton type="list-item" />
      <Skeleton type="avatar-text" />
    </div>
  ),
}

interface Person {
  name: string
  role: string
}

const person: Person = { name: 'Jane Doe', role: 'Product designer' }

/**
 * The skeleton is purely decorative (`aria-hidden`). The loading state is
 * announced by marking the surrounding region with `aria-busy`, which is
 * cleared when the real content replaces the skeleton. Use the same shape as
 * the content to avoid a layout shift.
 */
export const LoadingToContent: Story = {
  parameters: { layout: 'padded' },
  render: function Render() {
    const [isLoading, setIsLoading] = useState(true)

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Button
          variant="secondary"
          onPress={() => {
            setIsLoading((previous) => !previous)
          }}
        >
          {isLoading ? 'Show content' : 'Show skeleton'}
        </Button>
        <section aria-label="Profile" aria-busy={isLoading}>
          {isLoading ? (
            <Skeleton type="avatar-text" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Typography element="p" textStyle="labelLg">
                {person.name}
              </Typography>
              <Typography
                element="p"
                textStyle="labelSm"
                textColor="contentSecondary"
              >
                {person.role}
              </Typography>
            </div>
          )}
        </section>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const region = canvas.getByRole('region', { name: 'Profile' })
    await expect(region).toHaveAttribute('aria-busy', 'true')

    await userEvent.click(canvas.getByRole('button', { name: 'Show content' }))

    await expect(region).toHaveAttribute('aria-busy', 'false')
    await expect(canvas.getByText('Jane Doe')).toBeInTheDocument()
  },
}
