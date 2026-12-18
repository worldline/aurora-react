import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { Button } from '@/components/Button'

import { DataVisualization } from './DataVisualization'

const weekDays = ['Mon', 'Tue', 'Wen', 'Thr', 'Fri', 'Sat', 'Sun']

const meta = {
  title: 'components/DataVisualization',
  component: DataVisualization,
  parameters: {
    layout: 'centered',
  },
  render: (args) => (
    <div style={{ width: '100%', minWidth: '466px' }}>
      <DataVisualization {...args} />
    </div>
  ),
  args: {
    label: 'Weekly activity',
    categories: weekDays,
    series: [
      {
        name: 'Primary',
        variant: 'primary',
        values: [320, 150, 105, 225, 160, 400, 100],
      },
      {
        name: 'Past',
        variant: 'reference',
        values: [300, 200, 260, 230, 345, 200, 270],
      },
    ],
  },
} satisfies Meta<typeof DataVisualization>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithKpi: Story = {
  args: {
    kpi: {
      title: 'KPI title',
      metrics: [
        { label: 'Primary', variant: 'primary', value: '€11,557.73' },
        { label: 'Past', variant: 'reference', value: '€10,231.43' },
      ],
    },
  },
}

export const WithKpiTooltip: Story = {
  args: {
    showLegend: false,
    showTooltipTitle: false,
    kpi: {
      title: 'KPI title',
      tooltip: 'Total amount over the selected period',
      tooltipTriggerAriaLabel: 'More information about the KPI',
      metrics: [
        { label: 'Primary', variant: 'primary', value: '11,557.73' },
        { label: 'Past', variant: 'reference', value: '10,231.43' },
      ],
    },
  },
}

/**
 * While the data is being fetched, the KPI values are replaced by skeletons
 * and the chart keeps its axes without any data. The figure is flagged with
 * `aria-busy` and the data table is not exposed until loading is over.
 */
export const Loading: Story = {
  args: {
    isLoading: true,
    kpi: {
      title: 'Total transactions',
      tooltip: 'Total amount over the selected period',
      tooltipTriggerAriaLabel: 'More information about total transactions',
      metrics: [
        { label: 'Last 7 days', variant: 'primary', value: '11,557.73' },
        { label: 'Previous period', variant: 'reference', value: '10,231.43' },
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    await expect(
      canvas.getByRole('figure', { name: 'Weekly activity' }),
    ).toHaveAttribute('aria-busy', 'true')
    await expect(canvas.queryByText('11,557.73')).not.toBeInTheDocument()
    await expect(canvas.queryByRole('table')).not.toBeInTheDocument()
  },
}

export const LoadingToContent: Story = {
  render: function Render(args) {
    const [isLoading, setIsLoading] = useState(true)

    return (
      <div
        style={{
          width: '100%',
          minWidth: '466px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <Button
          variant="secondary"
          onPress={() => {
            setIsLoading((previous) => !previous)
          }}
        >
          {isLoading ? 'Show data' : 'Show loading'}
        </Button>
        <DataVisualization {...args} isLoading={isLoading} />
      </div>
    )
  },
  args: Loading.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const figure = canvas.getByRole('figure', { name: 'Weekly activity' })
    await expect(figure).toHaveAttribute('aria-busy', 'true')

    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }))

    await expect(figure).toHaveAttribute('aria-busy', 'false')
    await expect(canvas.getByText('11,557.73')).toBeInTheDocument()
    await expect(
      canvas.getByRole('table', { name: 'Weekly activity' }),
    ).toBeInTheDocument()
  },
}

export const MonthlyWithKpiTooltip: Story = {
  args: {
    label: 'Monthly activity',
    categories: [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ],
    series: [
      {
        name: 'Primary',
        variant: 'primary',
        values: [220, 340, 180, 260, 410, 300, 150, 280, 360, 240, 320, 450],
      },
      {
        name: 'Past',
        variant: 'reference',
        values: [200, 250, 230, 300, 280, 340, 210, 260, 300, 270, 290, 380],
      },
    ],
    showLegend: false,
    showTooltipTitle: false,
    kpi: {
      title: 'KPI title',
      tooltip: 'Total amount over the selected period',
      tooltipTriggerAriaLabel: 'More information about the KPI',
      metrics: [
        { label: 'Primary', variant: 'primary', value: '33,557.73' },
        { label: 'Past', variant: 'reference', value: '30,231.43' },
      ],
    },
  },
}

export const MultipleSeries: Story = {
  args: {
    series: [
      {
        name: 'Primary',
        variant: 'primary',
        values: [320, 150, 105, 225, 160, 400, 100],
      },
      {
        name: 'Secondary',
        variant: 'secondary',
        values: [200, 260, 180, 300, 240, 280, 220],
      },
      {
        name: 'Tertiary',
        variant: 'tertiary',
        values: [120, 100, 160, 140, 190, 170, 150],
      },
      {
        name: 'Quartiary',
        variant: 'quaternary',
        values: [60, 90, 70, 110, 80, 120, 90],
      },
      {
        name: 'Past',
        variant: 'reference',
        values: [300, 200, 260, 230, 345, 200, 270],
      },
    ],
  },
}

export const TableLegend: Story = {
  args: {
    legendStyle: 'table',
  },
}

export const WithoutLegend: Story = {
  args: {
    showLegend: false,
  },
}

export const WithPointLabels: Story = {
  args: {
    showTooltipTitle: false,
    series: [
      {
        name: 'Current period',
        variant: 'primary',
        values: [320, 150, 105, 225, 160, 400, 100],
        pointLabels: [
          '12 Oct',
          '13 Oct',
          '14 Oct',
          '15 Oct',
          '16 Oct',
          '17 Oct',
          '18 Oct',
        ],
      },
      {
        name: 'Previous period',
        variant: 'reference',
        values: [300, 200, 260, 230, 345, 200, 270],
        pointLabels: [
          '12 Sep',
          '13 Sep',
          '14 Sep',
          '15 Sep',
          '16 Sep',
          '17 Sep',
          '18 Sep',
        ],
      },
    ],
  },
}
