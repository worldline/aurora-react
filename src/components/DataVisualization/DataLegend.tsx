import cn from 'classnames'

import { Badge } from '@/components/Badge'
import { Typography } from '@/components/Typography'

import styles from './DataLegend.module.css'
import {
  DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS,
  type DataSeriesVariant,
} from './dataSeries'

export interface DataLegendItem {
  /**
   * Name of the data series
   */
  name: string
  /**
   * Data series variant, drives the color of the dot displayed before the name
   */
  variant?: DataSeriesVariant
  /**
   * Formatted value displayed next to the name (table style only)
   */
  value?: string
}

export type DataLegendStyle = 'row' | 'table'

interface DataLegendProps {
  /**
   * Series listed in the legend
   */
  items: Array<DataLegendItem>
  /**
   * Row: compact inline list. Table: one line per series with its value
   */
  legendStyle?: DataLegendStyle
  /**
   * Additional class on the root element
   */
  className?: string
}

const DataLegend = ({
  items,
  legendStyle = 'row',
  className,
}: DataLegendProps) => (
  <ul
    className={cn(styles.legend, styles[legendStyle], className)}
    data-style={legendStyle}
  >
    {items.map((legendItem) => (
      <li key={legendItem.name} className={styles.item}>
        <span className={styles.name}>
          {legendItem.variant !== undefined && (
            <Badge
              type="dot"
              emphasis={
                DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS[legendItem.variant]
              }
              aria-hidden="true"
            />
          )}
          <Typography
            element="span"
            textStyle={legendStyle === 'row' ? 'labelXs' : 'bodyMd'}
          >
            {legendItem.name}
          </Typography>
        </span>
        {legendStyle === 'table' && legendItem.value !== undefined && (
          <Typography
            element="span"
            textStyle="bodyMd"
            textColor="contentSecondary"
          >
            {legendItem.value}
          </Typography>
        )}
      </li>
    ))}
  </ul>
)

export { DataLegend }
