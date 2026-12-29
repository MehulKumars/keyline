'use client'

import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

export interface CorrectionProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** What it said before. */
  from: ReactNode
  /** What it says now. */
  to: ReactNode
  /** Milliseconds before the pen comes down. */
  delay?: number
}

/**
 * Something in a sentence has changed: a pen strikes out the old words and writes the new ones after them.
 * Both stay, so people who come back see what is different. The room for the new words is there from the
 * start, so the sentence never moves. Screen readers hear "was" and "now".
 */
export function Correction({ from, to, delay = 0, className, ...props }: CorrectionProps) {
  const root = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const box = root.current
    const line = box?.querySelector('svg')
    const next = box?.querySelector('ins')
    if (!box?.animate || !line || !next || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const pen = [
      line.animate(
        { clipPath: ['inset(-20% 100% -20% 0)', 'inset(-20% -2% -20% 0)'] },
        { delay, duration: 420, easing: 'cubic-bezier(0.5, 0.1, 0.3, 1)', fill: 'backwards' },
      ),
      next.animate(
        { clipPath: ['inset(-20% 100% -20% 0)', 'inset(-20% -2% -20% 0)'] },
        { delay: delay + 520, duration: 560, easing: 'cubic-bezier(0.4, 0, 0.3, 1)', fill: 'backwards' },
      ),
    ]
    for (const stroke of pen) stroke.pause()
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        for (const stroke of pen) stroke.play()
      },
      { threshold: 1 },
    )
    seen.observe(box)
    return () => {
      seen.disconnect()
      for (const stroke of pen) stroke.cancel()
    }
  }, [delay])

  return (
    <span ref={root} data-slot="correction" className={cn(className)} {...props}>
      <span className="sr-only">was </span>
      <del className="relative inline-block text-muted-foreground no-underline">
        {from}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-x-[0.15em] inset-y-0 h-full w-[calc(100%+0.3em)] overflow-visible"
        >
          <path
            d="M0 13.5C18 9.5 34 12.5 52 10.5S84 9 100 7.5"
            vectorEffect="non-scaling-stroke"
            strokeWidth="2"
            strokeLinecap="round"
            className="fill-none stroke-brand"
          />
        </svg>
      </del>
      <span className="sr-only">, now </span>
      <ins className="ml-[0.35em] inline-block font-medium text-brand-text no-underline">{to}</ins>
    </span>
  )
}
