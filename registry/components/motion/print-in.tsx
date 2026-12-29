'use client'

import { type ComponentProps, useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface PrintInProps extends ComponentProps<'div'> {
  /** Milliseconds from the first dot to the full picture. */
  duration?: number
  /** Milliseconds before it starts. */
  delay?: number
  /** Pixels between two dots. Coarse for a poster, fine for a portrait. */
  dot?: number
}

/**
 * A picture arrives as print dots that swell from left to right until they close. It happens once, when
 * most of it is in view, and afterwards nothing is left on it. Works on anything with a filled surface.
 * Change the `key` to print it again.
 */
export function PrintIn({
  duration = 1100,
  delay = 0,
  dot = 11,
  className,
  children,
  ...props
}: PrintInProps) {
  const root = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const edge = useId()
  const [printing, setPrinting] = useState(false)

  useLayoutEffect(() => {
    setPrinting('animate' in Element.prototype && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useLayoutEffect(() => {
    const [box, page] = [root.current, sheet.current]
    if (!printing || !box || !page) return
    const run = page.animate(
      { maskPosition: ['0 0, 76% 0', '0 0, 0% 0'] },
      { delay, duration, easing: 'cubic-bezier(0.4, 0.1, 0.5, 1)', fill: 'both' },
    )
    run.pause()
    run.onfinish = () => setPrinting(false)
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        run.play()
      },
      { threshold: 0.3 },
    )
    seen.observe(box)
    return () => {
      seen.disconnect()
      run.cancel()
    }
  }, [printing, duration, delay])

  /*
   * Soft dots, times a soft edge that travels across. The filter around it then makes every half
   * transparent spot either ink or paper, so a dot is as large as the edge allows it to be.
   */
  const mask = printing
    ? {
        maskImage:
          'radial-gradient(circle at center, black, rgb(0 0 0 / 0.6) 71%), linear-gradient(90deg, black 33%, transparent 67%)',
        maskSize: `${dot}px ${dot}px, 300% 100%`,
        maskPosition: '0 0, 76% 0',
        maskComposite: 'intersect',
      }
    : undefined

  return (
    <div ref={root} data-slot="print-in" className={cn('relative', className)} {...props}>
      {printing && (
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={edge} x="0" y="0" width="100%" height="100%">
            <feComponentTransfer>
              <feFuncA type="linear" slope="14" intercept="-7" />
            </feComponentTransfer>
          </filter>
        </svg>
      )}
      <div style={printing ? { filter: `url("#${edge}")` } : undefined}>
        <div ref={sheet} style={mask}>
          {children}
        </div>
      </div>
    </div>
  )
}
