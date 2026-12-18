import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Skeleton, type SkeletonType } from '.'

interface LoadingRegionProps {
  initiallyLoading?: boolean
}

const LoadingRegion = ({ initiallyLoading = true }: LoadingRegionProps) => {
  const [isLoading, setIsLoading] = useState(initiallyLoading)

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setIsLoading((previous) => !previous)
        }}
      >
        Toggle loading
      </button>
      <section aria-label="Profile" aria-busy={isLoading}>
        {isLoading ? (
          <Skeleton type="avatar-text" data-testid="skeleton" />
        ) : (
          <p>Jane Doe</p>
        )}
      </section>
    </div>
  )
}

describe('Skeleton', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should render a rectangle hidden from assistive technology by default', () => {
    render(<Skeleton data-testid="skeleton" />)

    const skeleton = screen.getByTestId('skeleton')
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    expect(skeleton).toHaveClass('type-rectangle')
    expect(skeleton).toHaveClass('shape')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it.each([
    ['circle', 'type-circle'],
    ['rectangle', 'type-rectangle'],
    ['text', 'type-text'],
    ['list-item', 'type-list-item'],
    ['avatar-text', 'type-avatar-text'],
  ] as const satisfies ReadonlyArray<readonly [SkeletonType, string]>)(
    'should render type="%s" with class "%s"',
    (type, expectedClass) => {
      render(<Skeleton type={type} data-testid="skeleton" />)

      expect(screen.getByTestId('skeleton')).toHaveClass(expectedClass)
    },
  )

  it.each([
    ['text', 3],
    ['list-item', 3],
    ['avatar-text', 3],
    ['circle', 1],
    ['rectangle', 1],
  ] as const)(
    'should render the expected number of shapes for type="%s"',
    (type, expectedShapeCount) => {
      const { container } = render(<Skeleton type={type} />)

      const shapes = container.querySelectorAll('.shape')
      expect(shapes).toHaveLength(expectedShapeCount)
    },
  )

  it('should convert numeric width and height to pixels', () => {
    render(<Skeleton width={120} height={32} data-testid="skeleton" />)

    expect(screen.getByTestId('skeleton')).toHaveStyle({
      width: '120px',
      height: '32px',
    })
  })

  it('should accept string sizes', () => {
    render(<Skeleton width="50%" height="2rem" data-testid="skeleton" />)

    expect(screen.getByTestId('skeleton')).toHaveStyle({
      width: '50%',
      height: '2rem',
    })
  })

  it.each([
    [{ width: 64 }, '64px'],
    [{ height: 64 }, '64px'],
  ] as const)(
    'should keep the circle square when only one dimension is provided (%o)',
    (dimensions, expectedSize) => {
      render(<Skeleton type="circle" data-testid="skeleton" {...dimensions} />)

      expect(screen.getByTestId('skeleton')).toHaveStyle({
        width: expectedSize,
        height: expectedSize,
      })
    },
  )

  it('should ignore height for composed types', () => {
    render(<Skeleton type="text" height={500} data-testid="skeleton" />)

    expect(screen.getByTestId('skeleton').style.height).toBe('')
  })

  it('should merge custom className and style', () => {
    render(
      <Skeleton
        className="custom-class"
        style={{ marginTop: '20px' }}
        width={100}
        data-testid="skeleton"
      />,
    )

    const skeleton = screen.getByTestId('skeleton')
    expect(skeleton).toHaveClass('custom-class')
    expect(skeleton).toHaveClass('skeleton')
    expect(skeleton).toHaveStyle({ marginTop: '20px', width: '100px' })
  })

  it('should let the parent hold the loading state and swap the skeleton for the content', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<LoadingRegion />)

    const region = screen.getByRole('region', { name: 'Profile' })
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByTestId('skeleton')).toBeInTheDocument()
    expect(screen.queryByText('Jane Doe')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Toggle loading' }))

    expect(region).toHaveAttribute('aria-busy', 'false')
    expect(screen.queryByTestId('skeleton')).not.toBeInTheDocument()
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Toggle loading' }))

    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByTestId('skeleton')).toBeInTheDocument()
  })
})
