import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import {
  DataVisualization,
  type DataVisualizationSeries,
} from './DataVisualization'

interface MockedChartProps {
  option: {
    series: Array<{
      name: string
      data: Array<number>
      lineStyle: { type: string }
    }>
    tooltip: {
      show?: boolean
      formatter: (params: Array<{ dataIndex: number }>) => string
    }
  }
}

const capturedProps = vi.hoisted(() => ({
  current: undefined as MockedChartProps | undefined,
}))

vi.mock('echarts-for-react/lib/core', () => ({
  default: (props: MockedChartProps) => {
    capturedProps.current = props
    return <div data-testid="echarts" />
  },
}))

// Design tokens are not loaded in jsdom, so the colors cannot be resolved
vi.mock('./useChartColors', () => ({
  useChartColors: () => ({
    series: {
      primary: '#00a693',
      secondary: '#0057b8',
      tertiary: '#b8860b',
      quaternary: '#8a2be2',
      reference: '#888888',
    },
    axisLabel: '#444444',
    gridLine: '#dddddd',
  }),
}))

const categories = ['Mon', 'Tue', 'Wed']

const series: Array<DataVisualizationSeries> = [
  { name: 'Current', variant: 'primary', values: [100, 200, 300] },
  { name: 'Past', variant: 'reference', values: [90, 180, 270] },
]

const getChartProps = (): MockedChartProps => {
  if (!capturedProps.current) {
    throw new Error('The chart has not been rendered')
  }
  return capturedProps.current
}

describe('DataVisualization', () => {
  beforeEach(() => {
    capturedProps.current = undefined
  })

  describe('chart', () => {
    test('should expose the chart with an accessible name', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      expect(
        screen.getByRole('figure', { name: 'Weekly activity' }),
      ).toBeInTheDocument()
    })

    test('should draw one line per series, dashed for the reference', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      const lines = getChartProps().option.series

      expect(lines.map((line) => line.name)).toEqual(['Current', 'Past'])
      expect(lines.map((line) => line.lineStyle.type)).toEqual([
        'solid',
        'dashed',
      ])
    })

    test('should expose the data in an accessible table', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      const table = screen.getByRole('table', { name: 'Weekly activity' })
      const tuesdayRow = within(table).getByRole('row', { name: /Tue/ })

      expect(
        within(tuesdayRow).getByRole('cell', { name: '200' }),
      ).toBeInTheDocument()
      expect(
        within(tuesdayRow).getByRole('cell', { name: '180' }),
      ).toBeInTheDocument()
    })

    test('should format values with formatValue', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          formatValue={(value) => `${String(value)} €`}
        />,
      )

      expect(screen.getAllByRole('cell', { name: '100 €' })).toHaveLength(1)
    })
  })

  describe('tooltip', () => {
    test('should render the category and every series for the hovered point', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      const markup = getChartProps().option.tooltip.formatter([
        { dataIndex: 1 },
      ])

      expect(markup).toContain('Tue')
      expect(markup).toContain('Current')
      expect(markup).toContain('200')
      expect(markup).toContain('Past')
      expect(markup).toContain('180')
    })

    test('should label each row with its point label instead of the series name', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          showTooltipTitle={false}
          series={[
            {
              name: 'Current',
              variant: 'primary',
              values: [100, 200, 300],
              pointLabels: ['12 Oct', '13 Oct', '14 Oct'],
            },
            {
              name: 'Past',
              variant: 'reference',
              values: [90, 180, 270],
              pointLabels: ['12 Sep', '13 Sep', '14 Sep'],
            },
          ]}
        />,
      )

      const markup = getChartProps().option.tooltip.formatter([
        { dataIndex: 1 },
      ])

      expect(markup).toContain('13 Oct')
      expect(markup).toContain('13 Sep')
      expect(markup).not.toContain('Current')
      expect(markup).not.toContain('Past')
    })

    test('should render nothing when no point is hovered', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      expect(getChartProps().option.tooltip.formatter([])).toBe('')
    })
  })

  describe('legend', () => {
    test('should list every series by default', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      const legend = screen.getByRole('list')

      expect(within(legend).getAllByRole('listitem')).toHaveLength(2)
      expect(within(legend).getByText('Current')).toBeInTheDocument()
      expect(within(legend).getByText('Past')).toBeInTheDocument()
    })

    test('should hide the legend when showLegend is false', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          showLegend={false}
        />,
      )

      expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    test('should support the table style', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          legendStyle="table"
        />,
      )

      expect(screen.getByRole('list')).toHaveAttribute('data-style', 'table')
    })
  })

  describe('kpi', () => {
    test('should not render a KPI by default', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      expect(screen.queryByText('KPI title')).not.toBeInTheDocument()
    })

    test('should render the KPI title and its metrics', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          kpi={{
            title: 'KPI title',
            metrics: [
              { label: 'Current', value: '€11,557.73' },
              { label: 'Past', value: '€10,231.43' },
            ],
          }}
        />,
      )

      expect(screen.getByText('KPI title')).toBeInTheDocument()
      expect(screen.getByText('€11,557.73')).toBeInTheDocument()
      expect(screen.getByText('€10,231.43')).toBeInTheDocument()
    })
  })

  describe('loading', () => {
    const kpi = {
      title: 'KPI title',
      metrics: [
        { label: 'Current', value: '€11,557.73' },
        { label: 'Past', value: '€10,231.43' },
      ],
    }

    test('should not be busy by default', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
        />,
      )

      expect(
        screen.getByRole('figure', { name: 'Weekly activity' }),
      ).toHaveAttribute('aria-busy', 'false')
    })

    test('should mark the chart as busy while loading', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          isLoading
        />,
      )

      expect(
        screen.getByRole('figure', { name: 'Weekly activity' }),
      ).toHaveAttribute('aria-busy', 'true')
    })

    test('should replace the KPI values with skeletons but keep the labels', () => {
      const { container } = render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          kpi={kpi}
          isLoading
        />,
      )

      expect(screen.getByText('KPI title')).toBeInTheDocument()
      expect(
        screen.getAllByRole('term').map((term) => term.textContent),
      ).toEqual(['Current', 'Past'])
      expect(screen.queryByText('€11,557.73')).not.toBeInTheDocument()
      expect(screen.queryByText('€10,231.43')).not.toBeInTheDocument()
      expect(
        container.querySelectorAll('[aria-hidden="true"].shape'),
      ).toHaveLength(2)
    })

    test('should draw empty lines and not expose the data while loading', () => {
      render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          isLoading
        />,
      )

      expect(screen.queryByRole('table')).not.toBeInTheDocument()
      expect(getChartProps().option.series.map((line) => line.data)).toEqual([
        [0, 0, 0],
        [0, 0, 0],
      ])
      expect(getChartProps().option.tooltip).toEqual({ show: false })
    })

    test('should show the data again when loading is over', () => {
      const { rerender } = render(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          kpi={kpi}
          isLoading
        />,
      )

      rerender(
        <DataVisualization
          label="Weekly activity"
          categories={categories}
          series={series}
          kpi={kpi}
          isLoading={false}
        />,
      )

      expect(screen.getByText('€11,557.73')).toBeInTheDocument()
      expect(
        screen.getByRole('table', { name: 'Weekly activity' }),
      ).toBeInTheDocument()
      expect(getChartProps().option.series.map((line) => line.data)).toEqual([
        [100, 200, 300],
        [90, 180, 270],
      ])
    })
  })
})
