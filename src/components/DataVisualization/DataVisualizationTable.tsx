import { VisuallyHidden } from 'react-aria-components'

import type { DataVisualizationSeries } from './chartOption'

interface DataVisualizationTableProps {
  /**
   * Caption describing what the table contains
   */
  label: string
  /**
   * Row headers, one per data point of each series
   */
  categories: Array<string>
  /**
   * Data series, one column each
   */
  series: Array<DataVisualizationSeries>
  /**
   * Formats a value of a series
   */
  formatValue: (value: number) => string
}

/**
 * Visually hidden table exposing the values of the chart to assistive
 * technologies.
 */
const DataVisualizationTable = ({
  label,
  categories,
  series,
  formatValue,
}: DataVisualizationTableProps) => (
  <VisuallyHidden elementType="div">
    <table>
      <caption>{label}</caption>
      <thead>
        <tr>
          <td />
          {series.map((dataSeries) => (
            <th key={dataSeries.name} scope="col">
              {dataSeries.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {categories.map((category, categoryIndex) => (
          <tr key={category}>
            <th scope="row">{category}</th>
            {series.map((dataSeries) => (
              <td key={dataSeries.name}>
                {formatValue(dataSeries.values[categoryIndex])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </VisuallyHidden>
)

export { DataVisualizationTable }
