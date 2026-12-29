'use client'

import { type ComponentProps, type ReactNode, useId, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

export interface StampProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** One word: Approved, Paid, Copy. */
  children: ReactNode
  /** The line below it, usually who and when. */
  note?: ReactNode
  tone?: 'brand' | 'success' | 'destructive'
  /** Degrees. By hand it is never straight. */
  turn?: number
  /** Set it to false where the stamp was already there when the page opened. */
  lands?: boolean
}

const TONES = {
  brand: 'text-brand',
  success: 'text-success',
  destructive: 'text-destructive',
} as const

/**
 * A rubber stamp for a decision that somebody made: it comes down fast, presses, and leaves uneven ink.
 * Put it where a hand would put it, half over the thing it belongs to. The word is real text.
 */
export function Stamp({
  children,
  note,
  tone = 'brand',
  turn = -7,
  lands = true,
  className,
  style,
  ...props
}: StampProps) {
  const root = useRef<HTMLSpanElement>(null)
  const ink = useId()

  useLayoutEffect(() => {
    const box = root.current
    if (!lands || !box?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const press = box.animate(
      [
        { opacity: 0, scale: 1.9, easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)' },
        { opacity: 0.9, scale: 0.955, offset: 0.46, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
        { opacity: 1, scale: 1 },
      ],
      { duration: 380 },
    )
    return () => press.cancel()
  }, [lands])

  return (
    <span
      ref={root}
      data-slot="stamp"
      className={cn(
        'pointer-events-none relative inline-grid select-none justify-items-center gap-0.5 rounded-lg border-[0.14em] border-current px-[0.6em] py-[0.3em] text-2xl leading-none',
        'mix-blend-multiply dark:mix-blend-screen',
        TONES[tone],
        className,
      )}
      style={{ rotate: `${turn}deg`, filter: `url("#${ink}")`, ...style }}
      {...props}
    >
      {/* The rubber never touches the paper everywhere. */}
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={ink} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.13" numOctaves="3" seed="4" />
          {/* Mostly full ink, thin in some places and never gone, so the word can always be read. */}
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -8 5.4" />
          <feComponentTransfer result="touch">
            <feFuncA type="linear" slope="0.62" intercept="0.38" />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="touch" operator="in" />
        </filter>
      </svg>
      <span className="font-bold">{children}</span>
      {note && <span className="font-medium text-[0.5em]">{note}</span>}
    </span>
  )
}
