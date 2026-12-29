'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
import { type ComponentProps, type CSSProperties, type ElementType, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

export interface ScrollInkProps extends Omit<ComponentProps<'p'>, 'children'> {
  children: string
  as?: ElementType
  /** How much of a word shows before it is inked, from 0 to 1. Under 0.4 it is hard to read. */
  faint?: number
}

/**
 * One long sentence whose words take on ink as it is scrolled through, so it is read at the pace of the
 * hand. Without scripts and with reduced motion it stands there in full ink.
 */
export function ScrollInk({
  children,
  as: Tag = 'p',
  faint = 0.4,
  className,
  style,
  ...props
}: ScrollInkProps) {
  const root = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: root, offset: ['start 0.82', 'end 0.42'] })
  const words = children.split(/\s+/)

  // One variable on the whole sentence. Every word works out its own share of it.
  const ink = (at: number) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    root.current?.style.setProperty('--read', (at * (words.length + 4)).toFixed(2))
  }
  useMotionValueEvent(scrollYProgress, 'change', ink)
  useLayoutEffect(() => ink(scrollYProgress.get()))

  return (
    <Tag
      ref={root}
      data-slot="scroll-ink"
      className={cn('text-balance', className)}
      style={{ '--read': 9999, '--faint': faint, ...style } as CSSProperties}
      {...props}
    >
      {words.map((word, i) => (
        <span key={i} style={{ opacity: `clamp(var(--faint), (var(--read) - ${i}) / 4, 1)` }}>
          {word}{' '}
        </span>
      ))}
    </Tag>
  )
}
