import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'

import { themes } from '@/__tests__/ThemeWrapper'
import { render } from '@/__tests__/visual/testUtils'

import { Badge, type BadgeEmphasis } from '.'

const testId = 'theme-wrapper'

const emphases: ReadonlyArray<BadgeEmphasis> = [
  'high',
  'low',
  'data-primary',
  'data-secondary',
  'data-tertiary',
  'data-quaternary',
  'data-past',
]

describe('Badge', () => {
  describe.each(themes)('%s mode', (theme) => {
    describe.each(emphases)('%s', (emphasis) => {
      test('dot', async () => {
        await render(<Badge type="dot" emphasis={emphasis} />, theme)

        await expect(page.getByTestId(testId)).toMatchScreenshot()
      })

      test('count', async () => {
        await render(
          <Badge type="count" emphasis={emphasis} count={5} />,
          theme,
        )

        await expect(page.getByTestId(testId)).toMatchScreenshot()
      })
    })

    test('count with two digits', async () => {
      await render(<Badge type="count" emphasis="high" count={42} />, theme)

      await expect(page.getByTestId(testId)).toMatchScreenshot()
    })

    test('count above max count', async () => {
      await render(<Badge type="count" emphasis="low" count={1500} />, theme)

      await expect(page.getByTestId(testId)).toMatchScreenshot()
    })

    test('count above custom max count', async () => {
      await render(
        <Badge type="count" emphasis="high" count={120} maxCount={99} />,
        theme,
      )

      await expect(page.getByTestId(testId)).toMatchScreenshot()
    })
  })
})
