import cn from 'classnames'
import { useId } from 'react'
import { ProgressBar } from 'react-aria-components'

import type { DataSeriesVariant } from '@/components/DataVisualization'
import { FieldLabel } from '@/components/Form/FieldLabel'
import { Typography } from '@/components/Typography'
import type { WithAriaLabelRequirement } from '@/utils/accessibility'

import styles from './DataProgressBar.module.css'

interface BaseProps {
  /** Current value. Must be between minValue and maxValue (inclusive). */
  value: number
  /** Lowest possible value. Must be lower than maxValue. @default 0 */
  minValue?: number
  /** Highest possible value. Must be higher than minValue. @default 100 */
  maxValue?: number
  /** Data series the bar belongs to, which drives its colour. @default 'primary' */
  variant?: DataSeriesVariant
  /** Additional CSS class applied to the root element. */
  className?: string
}

type TooltipProps =
  | {
      /** Text of the tooltip displayed next to the label. */
      tooltip: string
      /** Accessible name of the tooltip trigger button. */
      tooltipTriggerAriaLabel: string
    }
  | {
      /** Text of the tooltip displayed next to the label. */
      tooltip?: undefined
      /** Accessible name of the tooltip trigger button, required when tooltip is set. */
      tooltipTriggerAriaLabel?: undefined
    }

type LabelledProps = TooltipProps & {
  /**
   * Visible label, also used as the accessible name of the bar. Providing it
   * displays the header row with the value readout on the right.
   */
  label: string
  /** Displays the raw value before the percentage, e.g. "200 / 50%". @default false */
  showAbsolutes?: boolean
  /** Not allowed with a label: the label is the accessible name. */
  'aria-label'?: never
  /** Not allowed with a label: the label is the accessible name. */
  'aria-labelledby'?: never
}

type UnlabelledProps = WithAriaLabelRequirement<{
  /** Omit the label to hide the whole header (label, tooltip and value readout). */
  label?: undefined
  /** Only available with a label. */
  showAbsolutes?: never
  /** Only available with a label. */
  tooltip?: never
  /** Only available with a label. */
  tooltipTriggerAriaLabel?: never
}>

type Props = BaseProps & (LabelledProps | UnlabelledProps)

interface SegmentProps {
  /** Share of the bar covered by the segment, from 0 to 100. */
  percentage: number
  /** Data series the segment belongs to. */
  variant: DataSeriesVariant
}

const DataProgressBarSegment = ({ percentage, variant }: SegmentProps) => (
  <div
    className={cn(styles.indicator, styles[variant])}
    style={{ width: `${String(percentage)}%` }}
  />
)

const DataProgressBar = (props: Props) => {
  const {
    value,
    minValue = 0,
    maxValue = 100,
    variant = 'primary',
    className,
  } = props
  const labelId = useId()

  if (import.meta.env.DEV) {
    if (minValue >= maxValue) {
      throw new Error(
        `DataProgressBar: minValue (${String(minValue)}) must be lower than maxValue (${String(maxValue)}).`,
      )
    }
    if (value < minValue || value > maxValue) {
      throw new Error(
        `DataProgressBar: value (${String(value)}) must be between minValue (${String(minValue)}) and maxValue (${String(maxValue)}).`,
      )
    }
  }

  const percentage = ((value - minValue) / (maxValue - minValue)) * 100
  const percentageText = `${String(Math.round(percentage))}%`

  if (props.label === undefined) {
    return (
      <div className={cn(styles.container, className)}>
        <ProgressBar
          value={value}
          minValue={minValue}
          maxValue={maxValue}
          valueLabel={percentageText}
          aria-label={props['aria-label']}
          aria-labelledby={props['aria-labelledby']}
          className={styles.surface}
        >
          <DataProgressBarSegment percentage={percentage} variant={variant} />
        </ProgressBar>
      </div>
    )
  }

  const valueText =
    props.showAbsolutes === true
      ? `${String(value)} / ${percentageText}`
      : percentageText

  return (
    <div className={cn(styles.container, className)}>
      <div className={styles.header}>
        <FieldLabel
          id={labelId}
          label={props.label}
          tooltip={props.tooltip}
          tooltipTriggerAriaLabel={props.tooltipTriggerAriaLabel}
          className={styles.label}
        />
        {/* Hidden from assistive technologies: aria-valuetext already announces it */}
        <Typography
          element="span"
          textStyle="bodySm"
          textColor="contentSecondary"
          aria-hidden="true"
        >
          {valueText}
        </Typography>
      </div>
      <ProgressBar
        value={value}
        minValue={minValue}
        maxValue={maxValue}
        valueLabel={valueText}
        aria-labelledby={labelId}
        className={styles.surface}
      >
        <DataProgressBarSegment percentage={percentage} variant={variant} />
      </ProgressBar>
    </div>
  )
}

export { DataProgressBar }
