import { useSyncExternalStore } from 'react'

import { DATA_SERIES_VARIANTS, type DataSeriesVariant } from './dataSeries'

export interface ChartColors {
  series: Record<DataSeriesVariant, string>
  axisLabel: string
  gridLine: string
}

const readCssVariable = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()

const readChartColors = (): ChartColors => ({
  series: Object.fromEntries(
    DATA_SERIES_VARIANTS.map((variant) => [
      variant,
      readCssVariable(`--au-surface-data-${variant}-gradient-start`),
    ]),
  ) as Record<DataSeriesVariant, string>,
  axisLabel: readCssVariable('--au-content-secondary'),
  gridLine: readCssVariable('--au-border-neutral-low'),
})

/*
 * ECharts draws on a canvas, which cannot resolve CSS custom properties.
 * Colors are resolved from the design tokens and refreshed when the theme
 * (class or attribute on the root element) changes.
 */
const subscribeToTheme = (onChange: () => void): (() => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme', 'style'],
  })
  return () => {
    observer.disconnect()
  }
}

const getColorsSnapshot = (): string => JSON.stringify(readChartColors())

const getServerSnapshot = (): string => '{}'

const useChartColors = (): ChartColors | undefined => {
  const snapshot = useSyncExternalStore(
    subscribeToTheme,
    getColorsSnapshot,
    getServerSnapshot,
  )

  const colors = JSON.parse(snapshot) as Partial<ChartColors>
  if (!colors.series) {
    return undefined
  }
  // Tokens resolve to empty strings until the theme is applied on the root
  const areColorsResolved = [
    ...Object.values(colors.series),
    colors.axisLabel,
    colors.gridLine,
  ].every((color) => Boolean(color))
  return areColorsResolved ? (colors as ChartColors) : undefined
}

export { useChartColors }
