import { describe, expect, test } from 'vitest'

import { themes } from '@/__tests__/ThemeWrapper'
import { getWrapper, render } from '@/__tests__/visual/testUtils'
import type { DataSeriesVariant } from '@/components/DataVisualization'

import { DataProgressBar } from '.'

const variants: ReadonlyArray<DataSeriesVariant> = [
  'primary',
  'secondary',
  'tertiary',
  'quaternary',
  'reference',
]

describe('DataProgressBar', () => {
  describe.each(themes)('%s mode', (theme) => {
    test('default', async () => {
      await render(
        <DataProgressBar label="Acceptance rate" value={50} />,
        theme,
      )
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with absolutes', async () => {
      await render(
        <DataProgressBar
          label="Acceptance rate"
          value={200}
          maxValue={400}
          showAbsolutes
        />,
        theme,
      )
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with tooltip', async () => {
      await render(
        <DataProgressBar
          label="Acceptance rate"
          value={50}
          tooltip="Share of accepted payments"
          tooltipTriggerAriaLabel="More information"
        />,
        theme,
      )
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('without label', async () => {
      await render(
        <DataProgressBar aria-label="Acceptance rate" value={50} />,
        theme,
      )
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('empty', async () => {
      await render(<DataProgressBar label="Acceptance rate" value={0} />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('full', async () => {
      await render(
        <DataProgressBar label="Acceptance rate" value={100} />,
        theme,
      )
      await expect(getWrapper()).toMatchScreenshot()
    })

    test.each(variants)('%s variant', async (variant) => {
      await render(
        <DataProgressBar
          label="Acceptance rate"
          value={50}
          variant={variant}
        />,
        theme,
      )
      await expect(getWrapper()).toMatchScreenshot()
    })
  })
})
