import { composeStories } from '@storybook/react'
import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'

import { themes } from '@/__tests__/ThemeWrapper'
import { getWrapper, render } from '@/__tests__/visual/testUtils'

import * as npsScoreStories from './NpsScore.stories'

const {
  Default,
  WithSelectedScore,
  WithComment,
  WithCommentForDetractor,
  WithCommentForPassive,
  InBottomSheet,
  InModal,
} = composeStories(npsScoreStories)

const selectScore = async (score: string) => {
  await page.getByText(score, { exact: true }).click()
}

describe('NpsScore', () => {
  describe.each(themes)('%s mode', (theme) => {
    test('default', async () => {
      await render(<Default />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('default with hover', async () => {
      await render(<Default />, theme)
      await getWrapper().getByText('7', { exact: true }).hover()
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with selected score', async () => {
      await render(<WithSelectedScore />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with comment', async () => {
      await render(<WithComment />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with comment for a detractor', async () => {
      await render(<WithCommentForDetractor />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('with comment for a passive', async () => {
      await render(<WithCommentForPassive />, theme)
      await expect(getWrapper()).toMatchScreenshot()
    })

    test('in a bottom sheet', async () => {
      await render(<InBottomSheet />, theme)
      await page.getByRole('button', { name: 'Open bottom sheet' }).click()
      await selectScore('9')
      await expect(document.querySelector('body')).toMatchScreenshot()
    })

    test('in a modal', async () => {
      await render(<InModal />, theme)
      await page.getByRole('button', { name: 'Open modal' }).click()
      await selectScore('9')
      await expect(document.querySelector('body')).toMatchScreenshot()
    })

    test('in a modal once submitted', async () => {
      await render(<InModal />, theme)
      await page.getByRole('button', { name: 'Open modal' }).click()
      await selectScore('9')
      await page.getByRole('button', { name: 'Submit' }).click()
      await expect
        .element(page.getByText('Your feedback was submitted!'))
        .toBeVisible()
      await expect(document.querySelector('body')).toMatchScreenshot()
    })
  })
})
