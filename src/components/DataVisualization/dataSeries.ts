import type { BadgeEmphasis } from '@/components/Badge'

export type DataSeriesVariant =
  'primary' | 'secondary' | 'tertiary' | 'quaternary' | 'reference'

export const DATA_SERIES_VARIANTS: ReadonlyArray<DataSeriesVariant> = [
  'primary',
  'secondary',
  'tertiary',
  'quaternary',
  'reference',
]

/*
 * The reference series uses the "past" emphasis of the Badge, which is
 * backed by the `--au-surface-data-reference-gradient-*` tokens.
 */
export const DATA_SERIES_VARIANT_TO_BADGE_EMPHASIS: Record<
  DataSeriesVariant,
  BadgeEmphasis
> = {
  primary: 'data-primary',
  secondary: 'data-secondary',
  tertiary: 'data-tertiary',
  quaternary: 'data-quaternary',
  reference: 'data-past',
}
