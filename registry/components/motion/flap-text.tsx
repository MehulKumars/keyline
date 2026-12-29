'use client'

import { type ComponentProps, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

const REEL = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:-'

/** The cards a flap goes through on its way. The real way round is long, so only the last few are shown. */
function way(from: string, to: string, most: number) {
  if (from === to) return []
  const end = REEL.indexOf(to)
  if (end < 0) return [to]
  const start = REEL.indexOf(from)
  const between = (end - start + REEL.length) % REEL.length || REEL.length
  const steps = Math.min(between, most)
  return Array.from(
    { length: steps },
    (_, i) => REEL[(end - steps + 1 + i + REEL.length) % REEL.length] as string,
  )
}

export interface FlapTextProps extends Omit<ComponentProps<'span'>, 'children'> {
  children: string
  /** Number of flaps. Set it to the longest text this place will ever show, so the board keeps its size. */
  length?: number
  /** Milliseconds for one flap to fall. */
  pace?: number
}

/**
 * Text on split flaps, like a departure board. When the text changes, each flap turns forward to its new
 * letter, from left to right. Screen readers get the finished text only.
 */
export function FlapText({ children, length, pace = 62, className, ...props }: FlapTextProps) {
  const text = children.slice(0, length).padEnd(length ?? children.length)
  return (
    <span data-slot="flap-text" className={cn('inline-block whitespace-nowrap', className)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="inline-flex gap-[0.08em]">
        {[...text].map((letter, i) => (
          <Flap key={i} letter={letter} delay={Math.min(i * 34, 700)} pace={pace} />
        ))}
      </span>
    </span>
  )
}

const HALF = 'absolute inset-x-0 h-1/2 overflow-clip bg-foreground text-background'
const TOP = 'top-0 origin-bottom rounded-t-[0.1em]'
const BOTTOM = 'bottom-0 origin-top rounded-b-[0.1em]'

function Flap({ letter, delay, pace }: { letter: string; delay: number; pace: number }) {
  // `old` is on the board, `next` is the card behind it.
  const [cards, setCards] = useState({ old: letter, next: letter })
  const shown = useRef(letter)
  const upper = useRef<HTMLSpanElement>(null)
  const lower = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const [top, bottom] = [upper.current, lower.current]
    const cardsLeft = way(shown.current, letter, 7)
    if (!cardsLeft.length) return
    if (!top?.animate || !bottom || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.current = letter
      return setCards({ old: letter, next: letter })
    }
    let stopped = false
    let running: Animation[] = []
    const turn = () => {
      const next = cardsLeft.shift()
      if (stopped || next === undefined) return
      setCards({ old: shown.current, next })
      // The last one is heavier: it falls slower and lands softly.
      const last = cardsLeft.length === 0
      const time = last ? pace * 2.4 : pace
      running = [
        top.animate(
          { transform: ['rotateX(0deg)', 'rotateX(-90deg)'] },
          { duration: time * 0.45, easing: 'ease-in', fill: 'forwards' },
        ),
        bottom.animate(
          { transform: ['rotateX(90deg)', 'rotateX(0deg)'] },
          { delay: time * 0.45, duration: time * 0.55, easing: last ? 'ease-out' : 'linear', fill: 'both' },
        ),
      ]
      const lands = running[1] as Animation
      lands.onfinish = () => {
        shown.current = next
        setCards({ old: next, next })
        for (const r of running) r.cancel()
        turn()
      }
    }
    const timer = setTimeout(turn, delay)
    return () => {
      stopped = true
      clearTimeout(timer)
      for (const r of running) r.cancel()
      setCards({ old: shown.current, next: shown.current })
    }
  }, [letter, delay, pace])

  return (
    <span className="perspective-midrange relative block h-[1.44em] w-[0.86em] font-medium tabular-nums leading-none">
      <span className={cn(HALF, TOP)}>
        <Glyph top>{cards.next}</Glyph>
      </span>
      <span className={cn(HALF, BOTTOM)}>
        <Glyph>{cards.old}</Glyph>
      </span>
      <span ref={upper} className={cn(HALF, TOP)}>
        <Glyph top>{cards.old}</Glyph>
      </span>
      <span ref={lower} className={cn(HALF, BOTTOM)} style={{ transform: 'rotateX(90deg)' }}>
        <Glyph>{cards.next}</Glyph>
      </span>
      <span className="absolute inset-x-0 top-1/2 h-[max(1px,0.03em)] -translate-y-1/2 bg-background/70" />
    </span>
  )
}

function Glyph({ top, children }: { top?: boolean; children: string }) {
  return (
    <span className={cn('absolute inset-x-0 grid h-[200%] place-items-center', top ? 'top-0' : 'bottom-0')}>
      {children}
    </span>
  )
}
