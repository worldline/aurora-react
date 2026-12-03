import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge } from './index'

describe('Badge', () => {
  it('renders the count', () => {
    render(<Badge type="count" emphasis="high" count={12} />)

    expect(screen.getByText('12')).toBeInTheDocument()
  })

  it('shows the count as is when equal to maxCount', () => {
    render(<Badge type="count" emphasis="high" count={999} />)

    expect(screen.getByText('999')).toBeInTheDocument()
  })

  it('truncates the count above 999 by default', () => {
    render(<Badge type="count" emphasis="high" count={1500} />)

    expect(screen.getByText('999+')).toBeInTheDocument()
  })

  it('truncates the count above a custom maxCount', () => {
    render(<Badge type="count" emphasis="low" count={10} maxCount={9} />)

    expect(screen.getByText('9+')).toBeInTheDocument()
  })

  it('renders no text for a dot badge', () => {
    render(
      <Badge
        type="dot"
        emphasis="data-primary"
        count={5}
        role="img"
        aria-label="New notifications"
      />,
    )

    expect(
      screen.getByRole('img', { name: 'New notifications' }),
    ).toBeEmptyDOMElement()
  })

  it('forwards the className and HTML attributes', () => {
    render(
      <Badge
        type="count"
        emphasis="data-past"
        count={3}
        className="custom"
        data-testid="badge"
      />,
    )

    expect(screen.getByTestId('badge')).toHaveClass('custom')
  })
})
