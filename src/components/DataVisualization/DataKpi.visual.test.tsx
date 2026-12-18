import { describe, expect, test } from 'vitest'

import { themes } from '@/__tests__/ThemeWrapper'
import { render } from '@/__tests__/visual/testUtils'

import { DataKpi } from './DataKpi'

const metrics = [
  { label: 'Data label', variant: 'primary' as const, value: '€11,557.73' },
  { label: 'Data label', variant: 'primary' as const, value: '€10,231.43' },
]

describe('DataKpi', () => {
  describe.each(themes)('%s mode', (theme) => {
    test('default', async () => {
      await render(<DataKpi title="KPI title" metrics={metrics} />, theme)

      await expect(document.querySelector('body')).toMatchScreenshot()
    })

    test('loading', async () => {
      await render(
        <DataKpi title="KPI title" metrics={metrics} isLoading />,
        theme,
      )

      await expect(document.querySelector('body')).toMatchScreenshot()
    })

    test('with tooltip', async () => {
      await render(
        <DataKpi
          title="KPI title"
          metrics={metrics}
          tooltip="Explains the KPI"
          tooltipTriggerAriaLabel="More information"
        />,
        theme,
      )

      await expect(document.querySelector('body')).toMatchScreenshot()
    })
  })
})
