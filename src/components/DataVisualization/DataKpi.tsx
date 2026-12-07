import cn from 'classnames'

import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { HelpIcon } from '@/components/icons'
import { Tooltip, TooltipTrigger } from '@/components/Tooltip'
import { Typography } from '@/components/Typography'

import styles from './DataKpi.module.css'
import {
  DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS,
  type DataSeriesVariant,
} from './dataSeries'

export interface DataKpiMetric {
  /**
   * Label describing the metric
   */
  label: string
  /**
   * Data series variant, drives the color of the dot displayed before the label
   */
  variant?: DataSeriesVariant
  /**
   * Formatted value of the metric
   */
  value: string
}

type DataKpiTooltip =
  | {
      /**
       * Text of the tooltip displayed next to the title
       */
      tooltip: string
      /**
       * Accessible name of the tooltip trigger button
       */
      tooltipTriggerAriaLabel: string
    }
  | {
      /**
       * Text of the tooltip displayed next to the title
       */
      tooltip?: undefined
      /**
       * Accessible name of the tooltip trigger button, required when tooltip is
       * set
       */
      tooltipTriggerAriaLabel?: undefined
    }

export type DataKpiContent = DataKpiTooltip & {
  /**
   * Title of the KPI block
   */
  title: string
  /**
   * Metrics displayed under the title, the first one is the headline
   */
  metrics: Array<DataKpiMetric>
}

type DataKpiProps = DataKpiContent & {
  /**
   * Additional class on the root element
   */
  className?: string
}

const DataKpi = ({
  title,
  metrics,
  tooltip,
  tooltipTriggerAriaLabel,
  className,
}: DataKpiProps) => (
  <div className={cn(styles.kpi, className)}>
    <div className={styles.header}>
      <Typography element="p" textStyle="titleSm" textColor="contentSecondary">
        {title}
      </Typography>
      {tooltip !== undefined ? (
        <TooltipTrigger delay={300}>
          <Button
            aria-label={tooltipTriggerAriaLabel}
            variant="link"
            slot={null}
            className={styles['tooltip-trigger']}
          >
            <HelpIcon size={24} aria-hidden />
          </Button>
          <Tooltip title={tooltip} alignment="top" />
        </TooltipTrigger>
      ) : null}
    </div>
    <dl className={styles.metrics}>
      {metrics.map((metric, metricIndex) => {
        const textColor =
          metricIndex === 0 ? 'contentPrimary' : 'contentSecondary'
        return (
          <div key={metric.label} className={styles.metric}>
            <dt className={styles.label}>
              {metric.variant !== undefined && (
                <Badge
                  type="dot"
                  emphasis={
                    DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS[metric.variant]
                  }
                  aria-hidden="true"
                />
              )}
              <Typography
                element="span"
                textStyle="labelSm"
                textColor={textColor}
              >
                {metric.label}
              </Typography>
            </dt>
            <dd className={styles.value}>
              <Typography
                element="span"
                textStyle="metricSm"
                textColor={textColor}
              >
                {metric.value}
              </Typography>
            </dd>
          </div>
        )
      })}
    </dl>
  </div>
)

export { DataKpi }
