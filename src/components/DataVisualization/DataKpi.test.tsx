import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { DataKpi } from './DataKpi'

const metrics = [
  { label: 'Current', value: '€11,557.73' },
  { label: 'Past', value: '€10,231.43' },
]

describe('DataKpi', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('should not render a tooltip trigger by default', () => {
    render(<DataKpi title="KPI title" metrics={metrics} />)

    expect(
      screen.queryByRole('button', { name: 'More information' }),
    ).not.toBeInTheDocument()
  })

  test('should render the tooltip trigger next to the title', () => {
    render(
      <DataKpi
        title="KPI title"
        metrics={metrics}
        tooltip="Explains the KPI"
        tooltipTriggerAriaLabel="More information"
      />,
    )

    expect(screen.getByText('KPI title')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'More information' }),
    ).toBeInTheDocument()
  })

  test('should show the tooltip when the trigger is focused', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <DataKpi
        title="KPI title"
        metrics={metrics}
        tooltip="Explains the KPI"
        tooltipTriggerAriaLabel="More information"
      />,
    )

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    await user.tab()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    await waitFor(() => {
      expect(
        screen.getByRole('tooltip', { name: 'Explains the KPI' }),
      ).toBeVisible()
    })
  })

  test('should show the tooltip when the trigger is hovered', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <DataKpi
        title="KPI title"
        metrics={metrics}
        tooltip="Explains the KPI"
        tooltipTriggerAriaLabel="More information"
      />,
    )

    const trigger = screen.getByRole('button', { name: 'More information' })
    // React Aria only opens the tooltip on hover when the last interaction was
    // a pointer one, so reset the modality left behind by the keyboard test
    await user.pointer({ keys: '[MouseLeft]', target: document.body })
    await user.hover(trigger)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    await waitFor(() => {
      expect(
        screen.getByRole('tooltip', { name: 'Explains the KPI' }),
      ).toBeVisible()
    })
  })
})
