import { describe, expect, test } from 'vitest'

import { themes } from '@/__tests__/ThemeWrapper'
import { getWrapper, render } from '@/__tests__/visual/testUtils'

import { Skeleton, type SkeletonType } from '.'

const types: Array<SkeletonType> = [
  'circle',
  'rectangle',
  'text',
  'list-item',
  'avatar-text',
]

describe('Skeleton', () => {
  describe.each(themes)('%s mode', (theme) => {
    test.each(types)('type %s', async (type) => {
      await render(<Skeleton type={type} />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with custom size', async () => {
      await render(<Skeleton type="rectangle" width={240} height={80} />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })
  })
})
