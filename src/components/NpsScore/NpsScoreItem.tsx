'use client'

import {
  RadioButton as AriaRadioButton,
  RadioField as AriaRadioField,
} from 'react-aria-components'

import { Typography } from '../Typography'
import styles from './NpsScore.module.css'

interface NpsScoreItemProps {
  /** Score represented by the button, from 0 to 10. */
  score: number
  /** Accessible name announced for the score. */
  accessibleName: string
}

const NpsScoreItem = ({ score, accessibleName }: NpsScoreItemProps) => (
  <AriaRadioField value={String(score)} aria-label={accessibleName}>
    <AriaRadioButton className={styles.score}>
      {({ isSelected }) => (
        <Typography
          element="span"
          textStyle="bodyMdBold"
          textColor={isSelected ? 'contentOnBrand' : 'contentPrimary'}
        >
          {score}
        </Typography>
      )}
    </AriaRadioButton>
  </AriaRadioField>
)

export { NpsScoreItem }
