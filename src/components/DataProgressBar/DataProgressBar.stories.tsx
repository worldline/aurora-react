import type { Meta, StoryObj } from '@storybook/react-vite'

import { DataProgressBar } from '.'

const meta: Meta<typeof DataProgressBar> = {
  title: 'components/DataProgressBar',
  component: DataProgressBar,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Displays a value as a share of a total, using the colour of a data series.

The percentage is derived from \`value\`, \`minValue\` and \`maxValue\`.

**Label**

Providing a \`label\` displays a header with the label (and an optional tooltip) and the value
readout on the right. Without a \`label\` the whole header is hidden, so an \`aria-label\` or an
\`aria-labelledby\` is required to name the bar. The value is announced to assistive technologies
in both cases.
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 358 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    value: { table: { category: 'Value' } },
    minValue: { table: { category: 'Value' } },
    maxValue: { table: { category: 'Value' } },
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'tertiary', 'quaternary', 'reference'],
      table: { category: 'Appearance' },
    },
    label: { table: { category: 'Content' } },
    showAbsolutes: { table: { category: 'Content' } },
    tooltip: { table: { category: 'Content' } },
    tooltipTriggerAriaLabel: { table: { category: 'Content' } },
  },
  args: {
    label: 'Acceptance rate',
    value: 50,
  },
}

export default meta

type Story = StoryObj<typeof DataProgressBar>

export const Default: Story = {}

export const WithAbsolutes: Story = {
  args: {
    value: 200,
    maxValue: 400,
    showAbsolutes: true,
  },
}

export const WithTooltip: Story = {
  args: {
    tooltip: 'Share of accepted payments',
    tooltipTriggerAriaLabel: 'More information',
  },
}

export const WithoutLabel: Story = {
  args: {
    label: undefined,
    'aria-label': 'Acceptance rate',
  },
}

export const Empty: Story = {
  args: { value: 0 },
}

export const Full: Story = {
  args: { value: 100 },
}

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <DataProgressBar label="Primary" value={50} variant="primary" />
      <DataProgressBar label="Secondary" value={50} variant="secondary" />
      <DataProgressBar label="Tertiary" value={50} variant="tertiary" />
      <DataProgressBar label="Quaternary" value={50} variant="quaternary" />
      <DataProgressBar label="Reference" value={50} variant="reference" />
    </div>
  ),
}
