import cn from 'classnames'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { useMemo } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import {
  buildLineChartOption,
  type DataVisualizationSeries,
} from './chartOption'
import { DataKpi, type DataKpiContent } from './DataKpi'
import { DataLegend, type DataLegendStyle } from './DataLegend'
import { DataTooltip } from './DataTooltip'
import styles from './DataVisualization.module.css'
import { DataVisualizationTable } from './DataVisualizationTable'
import { useChartColors } from './useChartColors'

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer])

export type { DataVisualizationSeries }

interface DataVisualizationProps {
  /**
   * Accessible name describing what the chart shows
   */
  label: string
  /**
   * Values of the x axis, one per data point of each series
   */
  categories: Array<string>
  /**
   * Data series drawn as lines
   */
  series: Array<DataVisualizationSeries>
  /**
   * KPI block displayed above the chart
   */
  kpi?: DataKpiContent
  /**
   * Display the legend under the chart
   */
  showLegend?: boolean
  /**
   * Layout of the legend
   */
  legendStyle?: DataLegendStyle
  /**
   * Display the hovered category as the title of the tooltip
   */
  showTooltipTitle?: boolean
  /**
   * Height of the plotting area in pixels
   */
  height?: number
  /**
   * Formats a value for the tooltip and the accessible table
   */
  formatValue?: (value: number) => string
  /**
   * Show the loading state: skeletons replace the KPI values and the chart is
   * drawn empty. The data is not exposed until loading is over.
   */
  isLoading?: boolean
  /**
   * Additional class on the root element
   */
  className?: string
}

const DEFAULT_HEIGHT = 191

const formatNumber = (value: number): string => String(value)

const DataVisualization = ({
  label,
  categories,
  series,
  kpi,
  showLegend = true,
  legendStyle = 'row',
  showTooltipTitle = true,
  height = DEFAULT_HEIGHT,
  formatValue = formatNumber,
  isLoading = false,
  className,
}: DataVisualizationProps) => {
  const colors = useChartColors()

  const option = useMemo(() => {
    if (!colors) {
      return undefined
    }

    const renderTooltip = (categoryIndex: number): string =>
      renderToStaticMarkup(
        <DataTooltip
          title={showTooltipTitle ? categories[categoryIndex] : undefined}
          rows={series.map((dataSeries) => ({
            name: dataSeries.pointLabels?.[categoryIndex] ?? dataSeries.name,
            variant: dataSeries.variant,
            value: formatValue(dataSeries.values[categoryIndex]),
          }))}
        />,
      )

    return buildLineChartOption({
      categories,
      series,
      colors,
      renderTooltip,
      isLoading,
    })
  }, [categories, series, colors, formatValue, showTooltipTitle, isLoading])

  return (
    <figure
      className={cn(styles.chart, className)}
      aria-label={label}
      aria-busy={isLoading}
    >
      {kpi && <DataKpi {...kpi} isLoading={isLoading} />}
      <div className={styles.canvas} style={{ height }} aria-hidden="true">
        {option && (
          <ReactEChartsCore
            echarts={echarts}
            option={option}
            style={{ height: '100%', width: '100%' }}
            notMerge
          />
        )}
      </div>
      {showLegend && (
        <DataLegend
          legendStyle={legendStyle}
          items={series.map(({ name, variant }) => ({ name, variant }))}
        />
      )}
      {!isLoading && (
        <DataVisualizationTable
          label={label}
          categories={categories}
          series={series}
          formatValue={formatValue}
        />
      )}
    </figure>
  )
}

export { DataVisualization }
