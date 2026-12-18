import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { NpsScore } from '.'

const QUESTION =
  'How likely are you to recommend this Worldline platform to another colleague or business?'
const SCALE_DESCRIPTION = 'From 0 (Not likely) to 10 (Very likely)'

const DETRACTOR_PLACEHOLDER =
  'What is the main thing we should improve to better support you?'
const PASSIVE_PLACEHOLDER = 'What could we do to make a clear 9 or 10 for you?'
const PROMOTER_PLACEHOLDER =
  'What do you value most about working with this portal?'

const texts = {
  question: QUESTION,
  scaleDescription: SCALE_DESCRIPTION,
  lowestScoreLabel: 'Not likely',
  highestScoreLabel: 'Very likely',
}

const commentTexts = {
  commentLabel: 'Comment',
  commentPlaceholders: {
    detractor: DETRACTOR_PLACEHOLDER,
    passive: PASSIVE_PLACEHOLDER,
    promoter: PROMOTER_PLACEHOLDER,
  },
}

const scores = Array.from({ length: 11 }, (_, index) => index)

const getScoreName = (score: number): string => {
  if (score === 0) {
    return `0, ${texts.lowestScoreLabel}`
  }
  if (score === 10) {
    return `10, ${texts.highestScoreLabel}`
  }
  return String(score)
}

const getScoreRadio = (score: number): HTMLElement =>
  screen.getByRole('radio', { name: getScoreName(score) })

const getScoreRadios = (): Array<HTMLElement> => scores.map(getScoreRadio)

const getCommentField = (): HTMLElement =>
  screen.getByRole('textbox', { name: 'Comment' })

const ControlledNpsScore = () => {
  const [score, setScore] = useState<number | null>(3)

  return <NpsScore {...texts} value={score} onChange={setScore} />
}

const ControlledComment = () => {
  const [comment, setComment] = useState('Hello')

  return (
    <NpsScore
      {...texts}
      {...commentTexts}
      withComment
      defaultValue={9}
      commentValue={comment}
      onCommentChange={setComment}
    />
  )
}

describe('NpsScore', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('Required texts', () => {
    test('should require the texts at compile time, and the comment texts only with withComment', () => {
      // @ts-expect-error the question and the scale labels are required
      const withoutTexts = <NpsScore />
      // @ts-expect-error the comment label and placeholders are required with withComment
      const withoutCommentTexts = <NpsScore {...texts} withComment />
      // @ts-expect-error the comment texts are not accepted without withComment
      const withUnusedCommentTexts = <NpsScore {...texts} {...commentTexts} />

      expect([
        withoutTexts,
        withoutCommentTexts,
        withUnusedCommentTexts,
      ]).toHaveLength(3)
    })
  })

  describe('Rendering', () => {
    test('should render the scale as a radio group named after the question and described by the scale description', () => {
      render(<NpsScore {...texts} />)

      expect(
        screen.getByRole('radiogroup', { name: QUESTION }),
      ).toHaveAccessibleDescription(SCALE_DESCRIPTION)
    })

    test('should render each score from 0 to 10, and nothing else, in order', () => {
      render(<NpsScore {...texts} />)

      const radios = within(
        screen.getByRole('radiogroup', { name: QUESTION }),
      ).getAllByRole('radio', { name: /.+/ })

      expect(radios).toHaveLength(11)
      radios.forEach((radio, score) => {
        expect(radio).toBe(getScoreRadio(score))
      })
    })

    test('should announce the meaning of the lowest and highest scores', () => {
      render(<NpsScore {...texts} />)

      expect(
        screen.getByRole('radio', { name: '0, Not likely' }),
      ).toBeInTheDocument()
      expect(screen.getByRole('radio', { name: '5' })).toBeInTheDocument()
      expect(
        screen.getByRole('radio', { name: '10, Very likely' }),
      ).toBeInTheDocument()
    })

    test('should display the scale description', () => {
      render(<NpsScore {...texts} />)

      expect(screen.getByText(SCALE_DESCRIPTION)).toBeInTheDocument()
    })

    test('should display the title as a heading only when provided', () => {
      const { rerender } = render(<NpsScore {...texts} />)

      expect(
        screen.queryByRole('heading', { name: 'We value your feedback!' }),
      ).toBeNull()

      rerender(<NpsScore {...texts} title="We value your feedback!" />)

      expect(
        screen.getByRole('heading', {
          name: 'We value your feedback!',
          level: 2,
        }),
      ).toBeInTheDocument()
    })

    test('should render the title with the provided heading element', () => {
      render(
        <NpsScore
          {...texts}
          title="We value your feedback!"
          titleElement="h3"
        />,
      )

      expect(
        screen.getByRole('heading', {
          name: 'We value your feedback!',
          level: 3,
        }),
      ).toBeInTheDocument()
    })

    test('should display the provided texts in another language', () => {
      render(
        <NpsScore
          question="Recommanderiez-vous cette plateforme ?"
          scaleDescription="De 0 (Peu probable) à 10 (Très probable)"
          lowestScoreLabel="Peu probable"
          highestScoreLabel="Très probable"
        />,
      )

      expect(
        screen.getByRole('radiogroup', {
          name: 'Recommanderiez-vous cette plateforme ?',
        }),
      ).toHaveAccessibleDescription('De 0 (Peu probable) à 10 (Très probable)')
      expect(
        screen.getByRole('radio', { name: '0, Peu probable' }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('radio', { name: '10, Très probable' }),
      ).toBeInTheDocument()
    })
  })

  describe('Selection', () => {
    test('should not select any score by default', () => {
      render(<NpsScore {...texts} />)

      getScoreRadios().forEach((radio) => {
        expect(radio).not.toBeChecked()
      })
    })

    test('should select the score matching defaultValue', () => {
      render(<NpsScore {...texts} defaultValue={9} />)

      expect(screen.getByRole('radio', { name: '9' })).toBeChecked()
      expect(screen.getByRole('radio', { name: '8' })).not.toBeChecked()
    })

    test('should select a score on click and call onChange with it', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<NpsScore {...texts} onChange={onChange} />)

      await user.click(screen.getByRole('radio', { name: '7' }))

      expect(screen.getByRole('radio', { name: '7' })).toBeChecked()
      expect(onChange).toHaveBeenCalledExactlyOnceWith(7)
    })

    test('should change the selection with the arrow keys', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<NpsScore {...texts} defaultValue={4} onChange={onChange} />)

      await user.tab()
      await user.keyboard('{ArrowRight}')

      expect(screen.getByRole('radio', { name: '5' })).toBeChecked()
      expect(screen.getByRole('radio', { name: '4' })).not.toBeChecked()
      expect(onChange).toHaveBeenCalledExactlyOnceWith(5)
    })
  })

  describe('Controlled usage', () => {
    test('should not select a score by itself when the parent holds the state', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<NpsScore {...texts} value={3} onChange={onChange} />)

      await user.click(screen.getByRole('radio', { name: '8' }))

      expect(onChange).toHaveBeenCalledExactlyOnceWith(8)
      expect(screen.getByRole('radio', { name: '3' })).toBeChecked()
      expect(screen.getByRole('radio', { name: '8' })).not.toBeChecked()
    })

    test('should reflect the value updated by the parent', async () => {
      const user = userEvent.setup()
      render(<ControlledNpsScore />)

      await user.click(screen.getByRole('radio', { name: '8' }))

      expect(screen.getByRole('radio', { name: '8' })).toBeChecked()
      expect(screen.getByRole('radio', { name: '3' })).not.toBeChecked()
    })

    test('should show no selection when the value is null', () => {
      render(<NpsScore {...texts} value={null} />)

      getScoreRadios().forEach((radio) => {
        expect(radio).not.toBeChecked()
      })
    })
  })

  describe('Comment', () => {
    test('should not render the comment field without a selected score', () => {
      render(<NpsScore {...texts} {...commentTexts} withComment />)

      expect(screen.queryByRole('textbox', { name: 'Comment' })).toBeNull()
    })

    test('should open the comment field once a score is selected', async () => {
      const user = userEvent.setup()
      render(<NpsScore {...texts} {...commentTexts} withComment />)

      await user.click(screen.getByRole('radio', { name: '5' }))

      expect(screen.getByRole('textbox', { name: 'Comment' })).toBeVisible()
    })

    test('should not render the comment field when withComment is not set', async () => {
      const user = userEvent.setup()
      render(<NpsScore {...texts} />)

      await user.click(screen.getByRole('radio', { name: '5' }))

      // Without withComment there is no comment label to query the field by, so check its character counter
      expect(screen.queryByText('0/300')).toBeNull()
    })

    test.each([
      [0, DETRACTOR_PLACEHOLDER],
      [6, DETRACTOR_PLACEHOLDER],
      [7, PASSIVE_PLACEHOLDER],
      [8, PASSIVE_PLACEHOLDER],
      [9, PROMOTER_PLACEHOLDER],
      [10, PROMOTER_PLACEHOLDER],
    ])(
      'should show the placeholder matching the selected score %i',
      (score, placeholder) => {
        render(
          <NpsScore
            {...texts}
            {...commentTexts}
            withComment
            defaultValue={score}
          />,
        )

        expect(
          screen.getByRole('textbox', { name: 'Comment' }),
        ).toHaveAttribute('placeholder', placeholder)
      },
    )

    test.each([
      [[9, 2], DETRACTOR_PLACEHOLDER],
      [[2, 9], PROMOTER_PLACEHOLDER],
      [[10, 7], PASSIVE_PLACEHOLDER],
    ])(
      'should use the last selected score %j to pick the placeholder',
      async (selectedScores, placeholder) => {
        const user = userEvent.setup()
        render(<NpsScore {...texts} {...commentTexts} withComment />)

        for (const score of selectedScores) {
          await user.click(getScoreRadio(score))
        }

        expect(
          screen.getByRole('textbox', { name: 'Comment' }),
        ).toHaveAttribute('placeholder', placeholder)
      },
    )

    test('should display the provided comment label and placeholders in another language', () => {
      render(
        <NpsScore
          {...texts}
          withComment
          defaultValue={9}
          commentLabel="Commentaire"
          commentPlaceholders={{
            detractor: 'Que devrions-nous améliorer ?',
            passive: 'Que pouvons-nous faire de mieux ?',
            promoter: 'Qu’appréciez-vous le plus ?',
          }}
        />,
      )

      expect(
        screen.getByRole('textbox', { name: 'Commentaire' }),
      ).toHaveAttribute('placeholder', 'Qu’appréciez-vous le plus ?')
    })

    test('should call onCommentChange and update the counter when typing', async () => {
      const user = userEvent.setup()
      const onCommentChange = vi.fn()
      render(
        <NpsScore
          {...texts}
          {...commentTexts}
          withComment
          defaultValue={9}
          onCommentChange={onCommentChange}
        />,
      )

      await user.type(screen.getByRole('textbox', { name: 'Comment' }), 'Great')

      expect(onCommentChange).toHaveBeenLastCalledWith('Great')
      expect(screen.getByText('5/300')).toBeInTheDocument()
    })

    test('should display defaultCommentValue and its length in the counter', () => {
      render(
        <NpsScore
          {...texts}
          {...commentTexts}
          withComment
          defaultValue={9}
          defaultCommentValue="Great"
        />,
      )

      expect(getCommentField()).toHaveValue('Great')
      expect(screen.getByText('5/300')).toBeInTheDocument()
    })

    test('should not change the comment by itself when the parent holds the state', async () => {
      const user = userEvent.setup()
      const onCommentChange = vi.fn()
      render(
        <NpsScore
          {...texts}
          {...commentTexts}
          withComment
          defaultValue={9}
          commentValue="Hello"
          onCommentChange={onCommentChange}
        />,
      )

      await user.type(getCommentField(), '!')

      expect(onCommentChange).toHaveBeenLastCalledWith('Hello!')
      expect(getCommentField()).toHaveValue('Hello')
      expect(screen.getByText('5/300')).toBeInTheDocument()
    })

    test('should reflect the comment updated by the parent', async () => {
      const user = userEvent.setup()
      render(<ControlledComment />)

      await user.type(getCommentField(), '!')

      expect(getCommentField()).toHaveValue('Hello!')
      expect(screen.getByText('6/300')).toBeInTheDocument()
    })

    test('should keep the comment when the score changes and only update the placeholder', async () => {
      const user = userEvent.setup()
      render(<NpsScore {...texts} {...commentTexts} withComment />)

      await user.click(getScoreRadio(9))
      await user.type(getCommentField(), 'Great')
      await user.click(getScoreRadio(2))

      expect(getCommentField()).toHaveValue('Great')
      expect(getCommentField()).toHaveAttribute(
        'placeholder',
        DETRACTOR_PLACEHOLDER,
      )
    })

    test('should limit the comment to 300 characters', () => {
      render(
        <NpsScore {...texts} {...commentTexts} withComment defaultValue={9} />,
      )

      expect(screen.getByRole('textbox', { name: 'Comment' })).toHaveAttribute(
        'maxlength',
        '300',
      )
    })
  })
})
