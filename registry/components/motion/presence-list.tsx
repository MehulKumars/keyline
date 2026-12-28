'use client'

import { AnimatePresence, type HTMLMotionProps, MotionConfig, motion } from 'motion/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { enter, exit, spring } from '@/lib/motion'

/** Put PresenceItem children inside, each with a stable key. What is there on first render does not animate. */
export function PresenceList({ className, children, ...props }: ComponentProps<'ul'>) {
  return (
    <MotionConfig reducedMotion="user">
      {/* `relative`, because leaving items step out of the flow while the rest closes the gap. */}
      <ul data-slot="presence-list" className={cn('relative', className)} {...props}>
        <AnimatePresence initial={false} mode="popLayout">
          {children}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  )
}

export function PresenceItem({ className, ...props }: Omit<HTMLMotionProps<'li'>, 'layout'>) {
  return (
    <motion.li
      data-slot="presence-item"
      layout="position"
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: enter }}
      exit={{ opacity: 0, scale: 0.98, transition: exit }}
      transition={{ layout: spring.settle }}
      className={cn(className)}
      {...props}
    />
  )
}
