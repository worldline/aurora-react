'use client'

import cn from 'classnames'
import { type CSSProperties, type HTMLAttributes } from 'react'

import styles from './Skeleton.module.css'

type SkeletonType =
  'circle' | 'rectangle' | 'text' | 'list-item' | 'avatar-text'

interface SkeletonProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /**
   * Shape of the placeholder. Pick the one that matches the real content 1:1
   * to avoid a layout shift when the content replaces the skeleton.
   * - `circle`: avatar or icon
   * - `rectangle`: image, card or block of content
   * - `text`: a paragraph of three lines
   * - `list-item`: a row of a list or table
   * - `avatar-text`: a user/profile row (avatar and two lines)
   */
  type?: SkeletonType
  /**
   * Custom width of the skeleton (a number is converted to pixels).
   * For the `circle` type the height follows the width when it is not set.
   */
  width?: number | string
  /**
   * Custom height of the skeleton (a number is converted to pixels).
   * For the `circle` type the width follows the height when it is not set.
   * Ignored by the composed types (`text`, `list-item`, `avatar-text`), whose
   * height depends on their content.
   */
  height?: number | string
}

const typeClassMap: Record<SkeletonType, string> = {
  circle: styles['type-circle'],
  rectangle: styles['type-rectangle'],
  text: styles['type-text'],
  'list-item': styles['type-list-item'],
  'avatar-text': styles['type-avatar-text'],
}

const toCssSize = (size: number | string | undefined): string | undefined =>
  typeof size === 'number' ? `${String(size)}px` : size

const Skeleton = ({
  type = 'rectangle',
  width,
  height,
  className,
  style,
  ...props
}: SkeletonProps) => {
  const isCircle = type === 'circle'
  const isSimpleShape = isCircle || type === 'rectangle'

  const resolvedWidth = toCssSize(isCircle ? (width ?? height) : width)
  const resolvedHeight = toCssSize(isCircle ? (height ?? width) : height)

  const rootStyle: CSSProperties = {
    ...(resolvedWidth === undefined ? {} : { width: resolvedWidth }),
    ...(resolvedHeight === undefined || !isSimpleShape
      ? {}
      : { height: resolvedHeight }),
    ...style,
  }

  const rootClassName = cn(
    styles.skeleton,
    typeClassMap[type],
    isSimpleShape && styles.shape,
    className,
  )

  if (isSimpleShape) {
    return (
      <div
        {...props}
        aria-hidden="true"
        className={rootClassName}
        style={rootStyle}
      />
    )
  }

  if (type === 'text') {
    return (
      <div
        {...props}
        aria-hidden="true"
        className={rootClassName}
        style={rootStyle}
      >
        <div className={cn(styles.shape, styles['text-line-title'])} />
        <div className={cn(styles.shape, styles['text-line-body'])} />
        <div className={cn(styles.shape, styles['text-line-end'])} />
      </div>
    )
  }

  return (
    <div
      {...props}
      aria-hidden="true"
      className={rootClassName}
      style={rootStyle}
    >
      <div className={cn(styles.shape, styles.leading)} />
      <div className={styles.lines}>
        <div className={cn(styles.shape, styles['line-title'])} />
        <div className={cn(styles.shape, styles['line-subtitle'])} />
      </div>
    </div>
  )
}

export { Skeleton, type SkeletonProps, type SkeletonType }
