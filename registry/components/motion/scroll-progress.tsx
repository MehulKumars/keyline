'use client'

import { type HTMLMotionProps, motion, useScroll } from 'motion/react'
import type { RefObject } from 'react'
import { cn } from '@/lib/cn'

export interface ScrollProgressProps extends HTMLMotionProps<'div'> {
  /** The article to measure. Without it the whole page counts, footer and comments included. */
  target?: RefObject<HTMLElement | null>
  /** The box that scrolls, when it is not the page. */
  container?: RefObject<HTMLElement | null>
}

/** A thin line that shows how far you have read. It follows the scroll exactly, with no spring behind it. */
export function ScrollProgress({ target, container, className, style, ...props }: ScrollProgressProps) {
  const { scrollYProgress } = useScroll({
    container,
    ...(target && { target, offset: ['start start', 'end end'] as const }),
  })
  return (
    <motion.div
      data-slot="scroll-progress"
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-active', className)}
      style={{ scaleX: scrollYProgress, ...style }}
      {...props}
    />
  )
}
