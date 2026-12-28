'use client'

import { type HTMLMotionProps, motion, useReducedMotion, useSpring } from 'motion/react'
import { cn } from '@/lib/cn'

export interface TiltFrameProps extends HTMLMotionProps<'div'> {
  /** Degrees at the edge. More than 4 looks like a toy. */
  most?: number
}

/** A picture that leans a little towards the pointer. Touch and reduced motion get a plain, still frame. */
export function TiltFrame({ most = 2.5, className, style, children, ...props }: TiltFrameProps) {
  const still = useReducedMotion()
  const feel = { visualDuration: 0.35, bounce: 0 }
  const rotateX = useSpring(0, feel)
  const rotateY = useSpring(0, feel)

  return (
    <motion.div
      data-slot="tilt-frame"
      onPointerMove={(e) => {
        if (still || e.pointerType !== 'mouse') return
        const box = e.currentTarget.getBoundingClientRect()
        rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 2 * most)
        rotateX.set(((e.clientY - box.top) / box.height - 0.5) * -2 * most)
      }}
      onPointerLeave={() => {
        rotateX.set(0)
        rotateY.set(0)
      }}
      className={cn('group/tilt', className)}
      // The outer box stays flat and takes the pointer, so the edge never slips away from under it.
      style={{ perspective: 900, ...style }}
      {...props}
    >
      <motion.div className="h-full" style={{ rotateX, rotateY }}>
        {children as React.ReactNode}
      </motion.div>
    </motion.div>
  )
}
