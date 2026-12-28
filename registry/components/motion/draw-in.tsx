'use client'

import { type ComponentProps, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

const SHAPES = 'path, line, polyline, polygon, circle, ellipse, rect, text'

export interface DrawInProps extends ComponentProps<'div'> {
  /** Milliseconds for the whole drawing. The pen keeps one speed, so long lines take longer. */
  duration?: number
  /** Milliseconds before the pen touches the paper. */
  delay?: number
}

/**
 * Wrap one svg. Its lines are drawn once, in the order they stand in the code, when the drawing comes into
 * view. Text, fills and dashed lines appear when the pen gets to them. Afterwards nothing is left on the
 * svg, and without scripts or with reduced motion it is simply there. Change the `key` to draw it again.
 */
export function DrawIn({ duration = 1600, delay = 0, className, children, ...props }: DrawInProps) {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = root.current
    if (!box || !box.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const shapes = [...box.querySelectorAll<SVGElement>(SHAPES)]
      .filter((shape) => !shape.closest('defs, mask, clipPath'))
      .map((shape) => {
        const look = getComputedStyle(shape)
        const line = look.stroke !== 'none' && look.strokeDasharray === 'none'
        // Text and groups have no length of their own.
        return {
          shape,
          length: line && 'getTotalLength' in shape ? (shape as SVGPathElement).getTotalLength() : 0,
        }
      })
    const total = shapes.reduce((sum, s) => sum + s.length, 0) || 1

    let reached = 0
    const strokes = shapes.map(({ shape, length }) => {
      const begins = delay + (reached / total) * duration
      reached += length
      // With `pathLength` set, dashes are counted in that unit and not in drawn length.
      const unit = Number(shape.getAttribute('pathLength')) || length
      const stroke = length
        ? shape.animate(
            [
              // A round cap leaves a dot at zero length, so the line is hidden until the pen is there.
              { strokeDasharray: `${unit} ${unit}`, strokeDashoffset: unit, opacity: 0 },
              { opacity: getComputedStyle(shape).opacity, offset: 0.01 },
              { strokeDasharray: `${unit} ${unit}`, strokeDashoffset: 0 },
            ],
            {
              delay: begins,
              duration: Math.max(80, (length / total) * duration),
              easing: 'cubic-bezier(0.45, 0.05, 0.4, 1)',
              fill: 'backwards',
            },
          )
        : shape.animate(
            { opacity: [0, getComputedStyle(shape).opacity] },
            {
              delay: begins,
              duration: 240,
              easing: 'ease-out',
              fill: 'backwards',
            },
          )
      stroke.pause()
      return stroke
    })

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        for (const stroke of strokes) stroke.play()
      },
      { threshold: 0.35 },
    )
    seen.observe(box)
    return () => {
      seen.disconnect()
      for (const stroke of strokes) stroke.cancel()
    }
  }, [duration, delay])

  return (
    <div ref={root} data-slot="draw-in" className={cn('w-full', className)} {...props}>
      {children}
    </div>
  )
}
