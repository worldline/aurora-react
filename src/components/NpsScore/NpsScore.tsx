'use client'

import cn from 'classnames'
import { useId, useState } from 'react'
import { RadioGroup as AriaRadioGroup } from 'react-aria-components'

import { TextArea } from '../Form/TextArea'
import { type HeadingElement, Typography } from '../Typography'
import styles from './NpsScore.module.css'
import { NpsScoreItem } from './NpsScoreItem'

const MIN_SCORE = 0
const MAX_SCORE = 10
const PASSIVE_MIN_SCORE = 7
const PROMOTER_MIN_SCORE = 9
const COMMENT_MAX_LENGTH = 300

type ScoreGroup = 'detractor' | 'passive' | 'promoter'

interface NpsScoreCommentPlaceholders {
  /** Placeholder shown for detractors (scores from 0 to 6). */
  detractor: string
  /** Placeholder shown for passives (scores 7 and 8). */
  passive: string
  /** Placeholder shown for promoters (scores 9 and 10). */
  promoter: string
}

const scores = Array.from(
  { length: MAX_SCORE - MIN_SCORE + 1 },
  (_, index) => MIN_SCORE + index,
)

const getScoreGroup = (score: number): ScoreGroup => {
  if (score >= PROMOTER_MIN_SCORE) {
    return 'promoter'
  }
  if (score >= PASSIVE_MIN_SCORE) {
    return 'passive'
  }
  return 'detractor'
}

const getAccessibleName = (
  score: number,
  lowestScoreLabel: string,
  highestScoreLabel: string,
): string => {
  const scoreText = String(score)
  if (score === MIN_SCORE) {
    return `${scoreText}, ${lowestScoreLabel}`
  }
  if (score === MAX_SCORE) {
    return `${scoreText}, ${highestScoreLabel}`
  }
  return scoreText
}

interface BaseNpsScoreProps {
  /** Heading displayed above the question. Omit it when a container such as a modal or a bottom sheet already provides the heading. */
  title?: string
  /** Heading element used to render the title. Adapt the level to the structure of the page. Defaults to `h2`. */
  titleElement?: HeadingElement
  /** Question the user answers with a score. It is also the accessible name of the scale. */
  question: string
  /** Visible text describing the scale, displayed above the scores. */
  scaleDescription: string
  /** Meaning of the lowest score (0), announced to screen readers. */
  lowestScoreLabel: string
  /** Meaning of the highest score (10), announced to screen readers. */
  highestScoreLabel: string
  /** Selected score (controlled). Use `null` for no selection. */
  value?: number | null
  /** Initially selected score for uncontrolled usage. */
  defaultValue?: number | null
  /** Callback fired when the user selects a score. */
  onChange?: (score: number) => void
  /** Additional CSS class name applied to the root element. */
  className?: string
}

interface WithCommentProps {
  /** Opens an optional comment field once a score is selected. */
  withComment: true
  /** Accessible name of the comment field. */
  commentLabel: string
  /** Placeholders of the comment field, depending on the group of the selected score. */
  commentPlaceholders: NpsScoreCommentPlaceholders
  /** Content of the comment field (controlled). */
  commentValue?: string
  /** Initial content of the comment field for uncontrolled usage. */
  defaultCommentValue?: string
  /** Callback fired when the content of the comment field changes. */
  onCommentChange?: (comment: string) => void
}

interface WithoutCommentProps {
  withComment?: false
  commentLabel?: never
  commentPlaceholders?: never
  commentValue?: never
  defaultCommentValue?: never
  onCommentChange?: never
}

type NpsScoreProps = BaseNpsScoreProps &
  (WithCommentProps | WithoutCommentProps)

const NpsScore = ({
  title,
  titleElement = 'h2',
  question,
  scaleDescription,
  lowestScoreLabel,
  highestScoreLabel,
  value,
  defaultValue = null,
  onChange,
  withComment,
  commentLabel,
  commentPlaceholders,
  commentValue,
  defaultCommentValue,
  onCommentChange,
  className,
}: NpsScoreProps) => {
  const questionId = useId()
  const scaleDescriptionId = useId()
  const [internalScore, setInternalScore] = useState<number | null>(
    defaultValue,
  )

  const selectedScore = value === undefined ? internalScore : value

  const handleScoreChange = (newValue: string): void => {
    const newScore = Number(newValue)
    setInternalScore(newScore)
    onChange?.(newScore)
  }

  return (
    <div className={cn(styles.container, className)}>
      <div className={styles.heading}>
        {title === undefined ? null : (
          <Typography
            element={titleElement}
            textStyle="displaySm"
            textColor="contentPrimary"
          >
            {title}
          </Typography>
        )}
        <Typography
          element="p"
          textStyle="bodyMdBold"
          textColor="contentPrimary"
          id={questionId}
        >
          {question}
        </Typography>
      </div>

      <div className={styles.scale}>
        <Typography
          element="p"
          textStyle="captionMd"
          textColor="contentTertiary"
          className={styles['scale-description']}
          id={scaleDescriptionId}
        >
          {scaleDescription}
        </Typography>
        <AriaRadioGroup
          aria-labelledby={questionId}
          aria-describedby={scaleDescriptionId}
          orientation="horizontal"
          value={selectedScore === null ? null : String(selectedScore)}
          onChange={handleScoreChange}
          className={styles.scores}
        >
          {scores.map((score) => (
            <NpsScoreItem
              key={score}
              score={score}
              accessibleName={getAccessibleName(
                score,
                lowestScoreLabel,
                highestScoreLabel,
              )}
            />
          ))}
        </AriaRadioGroup>
      </div>

      {withComment && selectedScore !== null ? (
        <div className={styles.comment}>
          <TextArea
            aria-label={commentLabel}
            placeholder={commentPlaceholders[getScoreGroup(selectedScore)]}
            maxLength={COMMENT_MAX_LENGTH}
            value={commentValue}
            defaultValue={defaultCommentValue}
            onChange={onCommentChange}
          />
        </div>
      ) : null}
    </div>
  )
}

export { NpsScore, type NpsScoreCommentPlaceholders }
