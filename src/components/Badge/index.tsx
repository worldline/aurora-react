import cn from 'classnames'
import { type ComponentProps, type HTMLAttributes } from 'react'

import { Typography } from '../Typography'
import styles from './Badge.module.css'

type BadgeType = 'dot' | 'count'
type BadgeEmphasis =
  | 'high'
  | 'low'
  | 'data-primary'
  | 'data-secondary'
  | 'data-tertiary'
  | 'data-quaternary'
  | 'data-past'

const DEFAULT_MAX_COUNT = 999

interface Props extends HTMLAttributes<HTMLSpanElement> {
  /** Visual type: a plain `dot`, or a `count` pill displaying a number. */
  type: BadgeType
  /** Color emphasis of the badge. */
  emphasis: BadgeEmphasis
  /** Number displayed in a `count` badge. Ignored for `dot` badges. */
  count?: number
  /** Highest value displayed as is; above it, `{maxCount}+` is shown. */
  maxCount?: number
}

const formatCount = (count: number, maxCount: number): string =>
  count > maxCount ? `${String(maxCount)}+` : String(count)

const Badge = ({
  type,
  emphasis,
  count,
  maxCount = DEFAULT_MAX_COUNT,
  className,
  ...props
}: Props) => {
  const badgeClassName = cn(
    styles.badge,
    styles[type],
    styles[emphasis],
    className,
  )

  if (type === 'dot' || count === undefined) {
    return <span className={badgeClassName} {...props} />
  }

  return (
    <span className={badgeClassName} {...props}>
      <Typography
        element="span"
        textStyle="labelXs"
        textColor={emphasisToTextColor[emphasis]}
      >
        {formatCount(count, maxCount)}
      </Typography>
    </span>
  )
}

export { Badge, type BadgeType, type BadgeEmphasis }

const emphasisToTextColor: Record<
  BadgeEmphasis,
  ComponentProps<typeof Typography>['textColor']
> = {
  high: 'contentOnBrand',
  low: 'contentOnBrand',
  'data-primary': 'contentOnBrand',
  'data-secondary': 'contentPrimaryStatic',
  'data-tertiary': 'contentOnBrand',
  'data-quaternary': 'contentOnBrand',
  'data-past': 'contentOnBrand',
}
