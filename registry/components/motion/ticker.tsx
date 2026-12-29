'use client'

import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useBox } from '@/hooks/use-box'
import { cn } from '@/lib/cn'

export interface TickerProps extends ComponentProps<'section'> {
  /** What the row is about, for screen readers. */
  label: string
  /** Pixels per second. Text is comfortable to read up to about 60. */
  speed?: number
  /** Room between two items, as a class for `gap`. */
  gapClassName?: string
}

/**
 * A row that runs on without an end. It stops under the pointer, while something in it has focus and with
 * its button. When everything fits, it stands still, and with reduced motion it is a row you scroll.
 */
export function Ticker({
  label,
  speed = 40,
  gapClassName = 'gap-10',
  className,
  children,
  ...props
}: TickerProps) {
  const view = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLDivElement>(null)
  const belt = useRef<HTMLDivElement>(null)
  const run = useRef<Animation>(undefined)
  const [paused, setPaused] = useState(false)
  const [calm, setCalm] = useState(true)
  const window = useBox(view)
  const row = useBox(first)
  useLayoutEffect(() => setCalm(matchMedia('(prefers-reduced-motion: reduce)').matches), [])

  const width = row?.width ?? 0
  const runs = !calm && window !== null && width > window.width

  useEffect(() => {
    if (!runs || !belt.current?.animate) return
    // From the first row to exactly the same place in the second one.
    run.current = belt.current.animate(
      { transform: ['translateX(0)', `translateX(${-width}px)`] },
      { duration: (width / speed) * 1000, iterations: Number.POSITIVE_INFINITY },
    )
    return () => run.current?.cancel()
  }, [runs, width, speed])
  useEffect(() => {
    if (paused) run.current?.pause()
    else if (runs) run.current?.play()
  }, [paused, runs])

  /** Slows down like something with weight and does not freeze. */
  const pace = (to: number) => {
    const move = run.current
    if (!move) return
    const from = move.playbackRate
    const begin = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - begin) / 260)
      move.updatePlaybackRate(from + (to - from) * t)
      if (t < 1 && run.current === move) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  const items = cn('flex w-max shrink-0 items-center', gapClassName)
  // The gap has to come after the last item too, or the joint would show.
  const end = <span aria-hidden="true" className="w-0" />

  return (
    <section
      aria-label={label}
      data-slot="ticker"
      className={cn('group/ticker relative w-full', className)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && pace(0)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && pace(1)}
      onFocus={(e) => view.current?.contains(e.target) && pace(0)}
      onBlur={(e) => view.current?.contains(e.target) && pace(1)}
      {...props}
    >
      <div
        ref={view}
        className={cn('no-scrollbar', runs ? 'fade-x overflow-clip' : 'overflow-x-auto overscroll-x-contain')}
      >
        <div ref={belt} className="flex w-max">
          <div ref={first} className={items}>
            {children}
            {end}
          </div>
          {runs && (
            <div aria-hidden="true" inert className={items}>
              {children}
              {end}
            </div>
          )}
        </div>
      </div>
      {runs && (
        <Button
          variant="outline"
          size="icon-xs"
          aria-label={paused ? 'Let the row run' : 'Stop the row'}
          onClick={() => setPaused(!paused)}
          className={cn(
            'absolute top-1/2 right-2 -translate-y-1/2 transition-opacity duration-quick',
            !paused &&
              'opacity-0 focus-visible:opacity-100 group-hover/ticker:opacity-100 pointer-coarse:opacity-100',
          )}
        >
          {paused ? <PlayIcon weight="fill" /> : <PauseIcon weight="fill" />}
        </Button>
      )}
    </section>
  )
}
