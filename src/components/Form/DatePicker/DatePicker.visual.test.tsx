import { composeStories } from '@storybook/react'
import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'

import { themes } from '@/__tests__/ThemeWrapper'
import { render } from '@/__tests__/visual/testUtils'

import * as stories from './DatePicker.stories'

const { WithYearNavigation } = composeStories(stories)

describe('DatePicker', () => {
  describe.each(themes)('%s mode', (theme) => {
    test('with year navigation', async () => {
      await render(<WithYearNavigation />, theme)
      await expect.element(page.getByRole('dialog')).toBeVisible()
      await expect(document.querySelector('body')).toMatchScreenshot()
    })
  })
})
