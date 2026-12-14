import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { DataProgressBar } from '.'

describe('DataProgressBar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('with a label', () => {
    test('exposes a progressbar named after the label and announcing its value', () => {
      render(<DataProgressBar label="Acceptance rate" value={50} />)

      const progressbar = screen.getByRole('progressbar', {
        name: 'Acceptance rate',
      })
      expect(progressbar).toHaveAttribute('aria-valuenow', '50')
      expect(progressbar).toHaveAttribute('aria-valuemin', '0')
      expect(progressbar).toHaveAttribute('aria-valuemax', '100')
      expect(progressbar).toHaveAttribute('aria-valuetext', '50%')
    })

    test('displays the label and the percentage', () => {
      render(<DataProgressBar label="Acceptance rate" value={50} />)

      expect(screen.getByText('Acceptance rate')).toBeInTheDocument()
      expect(screen.getByText('50%')).toBeInTheDocument()
    })

    test('derives the percentage from minValue and maxValue', () => {
      render(
        <DataProgressBar
          label="Acceptance rate"
          value={100}
          minValue={0}
          maxValue={400}
        />,
      )

      expect(screen.getByText('25%')).toBeInTheDocument()
      expect(
        screen.getByRole('progressbar', { name: 'Acceptance rate' }),
      ).toHaveAttribute('aria-valuetext', '25%')
    })

    test('offsets the percentage by minValue', () => {
      render(
        <DataProgressBar
          label="Acceptance rate"
          value={150}
          minValue={100}
          maxValue={200}
        />,
      )

      expect(screen.getByText('50%')).toBeInTheDocument()
    })

    test('rounds the displayed percentage', () => {
      render(<DataProgressBar label="Acceptance rate" value={1} maxValue={3} />)

      expect(screen.getByText('33%')).toBeInTheDocument()
    })

    test('does not display the absolute value by default', () => {
      render(
        <DataProgressBar label="Acceptance rate" value={200} maxValue={400} />,
      )

      expect(screen.queryByText('200 / 50%')).not.toBeInTheDocument()
      expect(screen.getByText('50%')).toBeInTheDocument()
    })

    test('displays the absolute value before the percentage when showAbsolutes is set', () => {
      render(
        <DataProgressBar
          label="Acceptance rate"
          value={200}
          maxValue={400}
          showAbsolutes
        />,
      )

      expect(screen.getByText('200 / 50%')).toBeInTheDocument()
      expect(
        screen.getByRole('progressbar', { name: 'Acceptance rate' }),
      ).toHaveAttribute('aria-valuetext', '200 / 50%')
    })

    test('does not render a tooltip trigger by default', () => {
      render(<DataProgressBar label="Acceptance rate" value={50} />)

      expect(
        screen.queryByRole('button', { name: 'More information' }),
      ).not.toBeInTheDocument()
    })

    test('shows the tooltip when the trigger is hovered', async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      render(
        <DataProgressBar
          label="Acceptance rate"
          value={50}
          tooltip="Share of accepted payments"
          tooltipTriggerAriaLabel="More information"
        />,
      )

      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

      // React Aria only opens the tooltip on hover when the last interaction
      // was a pointer one, so reset the modality left behind by other tests
      await user.pointer({ keys: '[MouseLeft]', target: document.body })
      await user.hover(screen.getByRole('button', { name: 'More information' }))
      await act(async () => {
        await vi.advanceTimersByTimeAsync(500)
      })

      await waitFor(() => {
        expect(
          screen.getByRole('tooltip', { name: 'Share of accepted payments' }),
        ).toBeVisible()
      })
    })

    test('shows the tooltip when the trigger is focused with the keyboard', async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      render(
        <DataProgressBar
          label="Acceptance rate"
          value={50}
          tooltip="Share of accepted payments"
          tooltipTriggerAriaLabel="More information"
        />,
      )

      await user.tab()
      await act(async () => {
        await vi.advanceTimersByTimeAsync(500)
      })

      await waitFor(() => {
        expect(
          screen.getByRole('tooltip', { name: 'Share of accepted payments' }),
        ).toBeVisible()
      })
    })
  })

  describe('without a label', () => {
    test('is named by aria-label', () => {
      render(<DataProgressBar aria-label="Upload progress" value={50} />)

      expect(
        screen.getByRole('progressbar', { name: 'Upload progress' }),
      ).toBeInTheDocument()
    })

    test('is named by aria-labelledby', () => {
      render(
        <>
          <h2 id="heading">Storage used</h2>
          <DataProgressBar aria-labelledby="heading" value={50} />
        </>,
      )

      expect(
        screen.getByRole('progressbar', { name: 'Storage used' }),
      ).toBeInTheDocument()
    })

    test('hides the header, including the percentage', () => {
      render(<DataProgressBar aria-label="Upload progress" value={50} />)

      expect(screen.queryByText('50%')).not.toBeInTheDocument()
    })

    test('still announces the value to assistive technologies', () => {
      render(<DataProgressBar aria-label="Upload progress" value={50} />)

      const progressbar = screen.getByRole('progressbar', {
        name: 'Upload progress',
      })
      expect(progressbar).toHaveAttribute('aria-valuenow', '50')
      expect(progressbar).toHaveAttribute('aria-valuetext', '50%')
    })
  })

  describe('variants', () => {
    test.each([
      'primary',
      'secondary',
      'tertiary',
      'quaternary',
      'reference',
    ] as const)('applies the %s variant to the indicator', (variant) => {
      render(
        <DataProgressBar aria-label="Progress" value={50} variant={variant} />,
      )

      const progressbar = screen.getByRole('progressbar', { name: 'Progress' })
      expect(progressbar.firstElementChild?.className).toContain(variant)
    })

    test('uses the primary variant by default', () => {
      render(<DataProgressBar aria-label="Progress" value={50} />)

      const progressbar = screen.getByRole('progressbar', { name: 'Progress' })
      expect(progressbar.firstElementChild?.className).toContain('primary')
    })
  })

  describe('indicator width', () => {
    test.each([
      { value: 0, width: '0%' },
      { value: 50, width: '50%' },
      { value: 100, width: '100%' },
    ])(
      'fills $width of the surface when value is $value',
      ({ value, width }) => {
        render(<DataProgressBar aria-label="Progress" value={value} />)

        const progressbar = screen.getByRole('progressbar', {
          name: 'Progress',
        })
        expect(progressbar.firstElementChild).toHaveStyle({ width })
      },
    )
  })

  describe('validation', () => {
    test('throws when value is outside the range', () => {
      expect(() =>
        render(<DataProgressBar aria-label="Progress" value={101} />),
      ).toThrow('must be between minValue')
    })

    test('throws when minValue is not lower than maxValue', () => {
      expect(() =>
        render(
          <DataProgressBar
            aria-label="Progress"
            value={5}
            minValue={5}
            maxValue={5}
          />,
        ),
      ).toThrow('must be lower than maxValue')
    })
  })

  test('forwards className to the root element', () => {
    const { container } = render(
      <DataProgressBar aria-label="Progress" value={50} className="custom" />,
    )

    expect(container.firstElementChild).toHaveClass('custom')
  })

  describe('types', () => {
    test('requires an accessible name when there is no label', () => {
      // @ts-expect-error neither a label nor an aria-label is provided
      expect(<DataProgressBar value={50} />).toBeDefined()
    })

    test('does not allow a tooltip without a label', () => {
      expect(
        // @ts-expect-error the tooltip needs a visible label
        <DataProgressBar
          aria-label="Progress"
          value={50}
          tooltip="Information"
        />,
      ).toBeDefined()
    })

    test('requires the trigger aria-label when a tooltip is set', () => {
      expect(
        // @ts-expect-error tooltipTriggerAriaLabel is missing
        <DataProgressBar label="Progress" value={50} tooltip="Information" />,
      ).toBeDefined()
    })
  })
})
