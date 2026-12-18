import {
  color as echartsColor,
  type EChartsCoreOption,
  graphic,
} from 'echarts/core'

import type { DataSeriesVariant } from './dataSeries'
import type { ChartColors } from './useChartColors'

export interface DataVisualizationSeries {
  /**
   * Name of the series, displayed in the legend and the tooltip
   */
  name: string
  /**
   * Data series variant, drives the color of the line
   */
  variant: DataSeriesVariant
  /**
   * One value per category
   */
  values: Array<number>
  /**
   * Optional label per category, displayed in the tooltip instead of the
   * series name (e.g. the date of each point when series cover different periods)
   */
  pointLabels?: Array<string>
}

interface BuildLineChartOptionParams {
  categories: Array<string>
  series: Array<DataVisualizationSeries>
  colors: ChartColors
  renderTooltip: (categoryIndex: number) => string
  /**
   * Draw the empty frame of the chart (fixed y axis, flat lines, no tooltip)
   */
  isLoading?: boolean
}

const LOADING_Y_AXIS_MAX = 500
const LOADING_Y_AXIS_INTERVAL = 100
const LINE_WIDTH = 2
const LINE_FADE_RATIO = 0.15
const SYMBOL_SIZE = 8
const GRID_TOP = 8

/*
 * Horizontal gradient that fades a line in at its start and out at its end.
 */
const buildFadingColor = (baseColor: string): graphic.LinearGradient =>
  new graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: echartsColor.modifyAlpha(baseColor, 0) },
    { offset: LINE_FADE_RATIO, color: baseColor },
    { offset: 1 - LINE_FADE_RATIO, color: baseColor },
    { offset: 1, color: echartsColor.modifyAlpha(baseColor, 0) },
  ])

interface TooltipParam {
  dataIndex: number
}

const AXIS_LABEL_FONT_SIZE = 10
const X_AXIS_LABEL_MARGIN = 12
const Y_AXIS_LABEL_MARGIN = 16

const buildTooltipOption = (
  { gridLine }: ChartColors,
  renderTooltip: (categoryIndex: number) => string,
): EChartsCoreOption => ({
  trigger: 'axis',
  padding: 0,
  borderWidth: 0,
  backgroundColor: 'transparent',
  extraCssText: 'box-shadow: none;',
  axisPointer: { type: 'line', lineStyle: { color: gridLine } },
  formatter: (params: Array<TooltipParam>) =>
    params.length > 0 ? renderTooltip(params[0].dataIndex) : '',
})

const buildXAxisOption = (
  { axisLabel }: ChartColors,
  categories: Array<string>,
): EChartsCoreOption => ({
  type: 'category',
  data: categories,
  // Points are centered in their column, leaving room next to the y axis
  boundaryGap: true,
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: {
    color: axisLabel,
    fontSize: AXIS_LABEL_FONT_SIZE,
    margin: X_AXIS_LABEL_MARGIN,
  },
})

const buildYAxisOption = (
  { axisLabel, gridLine }: ChartColors,
  isLoading: boolean,
): EChartsCoreOption => ({
  type: 'value',
  ...(isLoading
    ? { min: 0, max: LOADING_Y_AXIS_MAX, interval: LOADING_Y_AXIS_INTERVAL }
    : {}),
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: {
    color: axisLabel,
    fontSize: AXIS_LABEL_FONT_SIZE,
    margin: Y_AXIS_LABEL_MARGIN,
  },
  splitLine: { lineStyle: { color: buildFadingColor(gridLine) } },
})

const buildSeriesOption = (
  dataSeries: DataVisualizationSeries,
  { series: seriesColors }: ChartColors,
  isLoading: boolean,
): EChartsCoreOption => ({
  name: dataSeries.name,
  type: 'line',
  data: isLoading ? dataSeries.values.map(() => 0) : dataSeries.values,
  smooth: true,
  showSymbol: false,
  symbolSize: SYMBOL_SIZE,
  lineStyle: {
    width: LINE_WIDTH,
    color: buildFadingColor(seriesColors[dataSeries.variant]),
    type: dataSeries.variant === 'reference' ? 'dashed' : 'solid',
  },
  itemStyle: { color: seriesColors[dataSeries.variant] },
})

const buildLineChartOption = ({
  categories,
  series,
  colors,
  renderTooltip,
  isLoading = false,
}: BuildLineChartOptionParams): EChartsCoreOption => ({
  animation: false,
  grid: {
    top: GRID_TOP,
    right: 0,
    bottom: 0,
    left: 0,
    outerBoundsMode: 'same',
    outerBoundsContain: 'axisLabel',
  },
  tooltip: isLoading
    ? { show: false }
    : buildTooltipOption(colors, renderTooltip),
  xAxis: buildXAxisOption(colors, categories),
  yAxis: buildYAxisOption(colors, isLoading),
  series: series.map((dataSeries) =>
    buildSeriesOption(dataSeries, colors, isLoading),
  ),
})

export { buildLineChartOption }
