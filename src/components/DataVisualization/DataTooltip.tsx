import { Badge } from '@/components/Badge'
import { Typography } from '@/components/Typography'

import {
  DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS,
  type DataSeriesVariant,
} from './dataSeries'
import styles from './DataTooltip.module.css'

export interface DataTooltipRow {
  /**
   * Name of the data series
   */
  name: string
  /**
   * Data series variant, drives the color of the dot displayed before the name
   */
  variant?: DataSeriesVariant
  /**
   * Formatted value of the series for the hovered point
   */
  value: string
  /**
   * Formatted value relative to a reference, displayed after the value
   */
  relative?: string
}

interface DataTooltipProps {
  /**
   * Title of the tooltip, usually the hovered category
   */
  title?: string
  /**
   * One row per data series
   */
  rows: Array<DataTooltipRow>
}

/**
 * Tooltip content describing the data points of every series for one category.
 */
const DataTooltip = ({ title, rows }: DataTooltipProps) => (
  <div className={styles.tooltip}>
    {title !== undefined && (
      <Typography element="p" textStyle="bodySm" className={styles.text}>
        {title}
      </Typography>
    )}
    {rows.map((row) => (
      <div key={row.name} className={styles.row}>
        <span className={styles.name}>
          {row.variant !== undefined && (
            <Badge
              type="dot"
              emphasis={DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS[row.variant]}
              aria-hidden="true"
            />
          )}
          <Typography element="span" textStyle="bodySm" className={styles.text}>
            {row.name}
          </Typography>
        </span>
        <Typography element="span" textStyle="bodySm" className={styles.text}>
          {row.relative === undefined
            ? row.value
            : `${row.value} / ${row.relative}`}
        </Typography>
      </div>
    ))}
  </div>
)

export { DataTooltip }
