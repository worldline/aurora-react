import type { Meta, StoryObj } from '@storybook/react-vite'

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
