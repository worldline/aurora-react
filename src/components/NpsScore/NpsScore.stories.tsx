import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'

import { CheckCircleIcon } from '@/components/icons'

import { BottomSheet } from '../BottomSheet'
import { Button } from '../Button'
import { FeaturedIcon } from '../FeaturedIcon'
import { Modal } from '../Modal'
import { Typography } from '../Typography'
import { NpsScore } from './NpsScore'
import styles from './NpsScore.stories.module.css'

const FEEDBACK_TITLE = 'We value your feedback!'

const NPS_TEXTS = {
  question:
    'How likely are you to recommend this Worldline platform to another colleague or business?',
  scaleDescription: 'From 0 (Not likely) to 10 (Very likely)',
  lowestScoreLabel: 'Not likely',
  highestScoreLabel: 'Very likely',
}

const COMMENT_TEXTS = {
  commentLabel: 'Comment',
  commentPlaceholders: {
    detractor:
      'What is the main thing we should improve to better support you?',
    passive: 'What could we do to make a clear 9 or 10 for you?',
    promoter: 'What do you value most about working with this portal?',
  },
}

const meta: Meta<typeof NpsScore> = {
  title: 'Components/NpsScore',
  component: NpsScore,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: {
    ...NPS_TEXTS,
    title: FEEDBACK_TITLE,
  },
  argTypes: {
    title: {
      control: 'text',
      table: { category: 'Content' },
    },
    titleElement: {
      control: 'select',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      table: {
        category: 'Content',
        type: { summary: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'" },
        defaultValue: { summary: "'h2'" },
      },
    },
    question: {
      control: 'text',
      table: { category: 'Content' },
    },
    scaleDescription: {
      control: 'text',
      table: { category: 'Content' },
    },
    lowestScoreLabel: {
      control: 'text',
      table: { category: 'Accessibility' },
    },
    highestScoreLabel: {
      control: 'text',
      table: { category: 'Accessibility' },
    },
    value: {
      control: { type: 'number', min: 0, max: 10, step: 1 },
      table: { category: 'Selection', type: { summary: 'number | null' } },
    },
    defaultValue: {
      control: { type: 'number', min: 0, max: 10, step: 1 },
      table: { category: 'Selection', type: { summary: 'number | null' } },
    },
    onChange: {
      action: 'changed',
      table: { category: 'Selection' },
    },
    // The comment props are declared in a union (with or without comment),
    // which the docgen does not read: their description and type are set here.
    withComment: {
      description: 'Opens an optional comment field once a score is selected.',
      control: 'boolean',
      table: {
        category: 'Comment',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    commentLabel: {
      description:
        'Accessible name of the comment field. Required when `withComment` is set.',
      control: 'text',
      table: { category: 'Comment', type: { summary: 'string' } },
    },
    commentPlaceholders: {
      description:
        'Placeholders of the comment field, depending on the group of the selected score. Required when `withComment` is set.',
      control: 'object',
      table: {
        category: 'Comment',
        type: {
          summary: 'NpsScoreCommentPlaceholders',
          detail: '{ detractor: string; passive: string; promoter: string }',
        },
      },
    },
    commentValue: {
      description: 'Content of the comment field (controlled).',
      control: 'text',
      table: { category: 'Comment', type: { summary: 'string' } },
    },
    defaultCommentValue: {
      description:
        'Initial content of the comment field for uncontrolled usage.',
      control: 'text',
      table: { category: 'Comment', type: { summary: 'string' } },
    },
    onCommentChange: {
      description:
        'Callback fired when the content of the comment field changes.',
      action: 'comment changed',
      table: {
        category: 'Comment',
        type: { summary: '(comment: string) => void' },
      },
    },
  },
  decorators: [
    (Story) => (
      <div className={styles.container}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NpsScore>

export default meta
type Story = StoryObj<typeof NpsScore>

const COMMENT_CONTROLS_OFF = {
  withComment: { control: false },
  commentLabel: { control: false },
  commentPlaceholders: { control: false },
  commentValue: { control: false },
  defaultCommentValue: { control: false },
  onCommentChange: { control: false },
} as const

export const Default: Story = {
  argTypes: COMMENT_CONTROLS_OFF,
}

export const WithSelectedScore: Story = {
  args: {
    defaultValue: 9,
  },
  argTypes: COMMENT_CONTROLS_OFF,
}

export const WithComment: Story = {
  args: {
    ...COMMENT_TEXTS,
    defaultValue: 9,
    withComment: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The comment field opens once a score is selected. Its placeholder depends on the group of the score: detractors (0-6), passives (7-8) and promoters (9-10).',
      },
    },
  },
}

export const WithCommentForDetractor: Story = {
  args: {
    ...COMMENT_TEXTS,
    defaultValue: 4,
    withComment: true,
  },
}

export const WithCommentForPassive: Story = {
  args: {
    ...COMMENT_TEXTS,
    defaultValue: 7,
    withComment: true,
  },
}

const NpsScoreInBottomSheet = (args: ComponentProps<typeof NpsScore>) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <BottomSheet.Trigger>
      <Button
        onPress={() => {
          setIsOpen(true)
        }}
      >
        Open bottom sheet
      </Button>
      <BottomSheet
        title={FEEDBACK_TITLE}
        closeLabel="Close"
        height="content"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        primaryAction={{
          label: 'Submit',
          action: () => {
            setIsOpen(false)
          },
        }}
      >
        <NpsScore {...args} title={undefined} />
      </BottomSheet>
    </BottomSheet.Trigger>
  )
}

export const InBottomSheet: Story = {
  args: {
    ...COMMENT_TEXTS,
    withComment: true,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'On small screens the scores wrap onto two rows. The heading is provided by the bottom sheet, so `title` is omitted.',
      },
    },
  },
  render: (args) => <NpsScoreInBottomSheet {...args} />,
}

const FeedbackSubmitted = () => (
  <div className={styles.confirmation}>
    <FeaturedIcon
      type="circle"
      size="3xlarge"
      emphasis="medium"
      icon={<CheckCircleIcon aria-hidden />}
    />
    <div className={styles['confirmation-text']}>
      <Typography element="p" textStyle="displaySm" textColor="contentPrimary">
        Your feedback was submitted!
      </Typography>
      <Typography element="p" textStyle="bodyMd" textColor="contentSecondary">
        Thank you for helping us improve our product.
      </Typography>
    </div>
  </div>
)

const NpsScoreInModal = (args: ComponentProps<typeof NpsScore>) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleOpenChange = (isOpening: boolean): void => {
    setIsOpen(isOpening)
    if (isOpening) {
      setIsSubmitted(false)
    }
  }

  return (
    <Modal.Trigger>
      <Button
        onPress={() => {
          handleOpenChange(true)
        }}
      >
        Open modal
      </Button>
      <Modal
        title={FEEDBACK_TITLE}
        closeLabel="Close"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        primaryAction={
          isSubmitted
            ? undefined
            : {
                label: 'Submit',
                action: () => {
                  setIsSubmitted(true)
                },
              }
        }
        secondaryAction={
          isSubmitted
            ? {
                label: 'Close',
                action: () => {
                  setIsOpen(false)
                },
              }
            : undefined
        }
      >
        {isSubmitted ? (
          <FeedbackSubmitted />
        ) : (
          <NpsScore {...args} title={undefined} />
        )}
      </Modal>
    </Modal.Trigger>
  )
}

export const InModal: Story = {
  args: {
    ...COMMENT_TEXTS,
    withComment: true,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The heading is provided by the modal, so `title` is omitted. Submitting replaces the content with a confirmation.',
      },
    },
  },
  render: (args) => <NpsScoreInModal {...args} />,
}
