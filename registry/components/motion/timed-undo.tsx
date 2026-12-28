'use client'

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface TimedUndoProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The button that starts it. Call `start` instead of doing the thing. */
  children: (start: () => void) => ReactNode
  /** Does the thing. Runs once, when the time is up or the person does not want to wait. */
  onRun: () => void
  onStop?: () => void
  /** What is about to happen, in the -ing form: "Sending to 214 readers". */
  label: ReactNode
  /** Milliseconds. Long enough to read the label twice. */
  delay?: number
  stopLabel?: string
  /** Leave it out when skipping the wait makes no sense. */
  nowLabel?: string
}

/**
 * Nothing has happened while the line is still draining, so stopping is a real stop and not a repair.
 * Taking the part off the page before the time is up also stops it.
 */
export function TimedUndo({
  children,
  onRun,
  onStop,
  label,
  delay = 6000,
  stopLabel = 'Undo',
  nowLabel,
  className,
  ...props
}: TimedUndoProps) {
  const root = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLSpanElement>(null)
  const wasWaiting = useRef(false)
  const run = useRef(onRun)
  const [waiting, setWaiting] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const whole = Math.ceil(delay / 1000)

  useEffect(() => {
    run.current = onRun
  })

  useEffect(() => {
    if (!waiting) return
    const began = performance.now()
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    // The line is the clock, so it stays under reduced motion, in one step per second.
    const drain = line.current?.animate(
      { transform: ['scaleX(1)', 'scaleX(0)'] },
      { duration: delay, easing: calm ? `steps(${whole})` : 'linear', fill: 'both' },
    )
    const tick = setInterval(() => {
      const left = Math.max(0, delay - (performance.now() - began))
      setSeconds(Math.ceil(left / 1000))
      if (left > 0) return
      clearInterval(tick)
      setWaiting(false)
      run.current()
    }, 100)
    return () => {
      clearInterval(tick)
      drain?.cancel()
    }
  }, [waiting, delay, whole])

  // The button that had the focus is gone after each change, so hand it on.
  useEffect(() => {
    if (waiting === wasWaiting.current) return
    wasWaiting.current = waiting
    const lost = document.activeElement === document.body || document.activeElement === null
    if (!lost) return
    // Always the way back first, so that pressing Enter twice stops the action and never hurries it.
    const next =
      root.current?.querySelector<HTMLElement>('[data-stop]') ??
      root.current?.querySelector<HTMLElement>('button, a[href]')
    next?.focus()
  }, [waiting])

  const start = () => {
    setSeconds(whole)
    setWaiting(true)
  }

  return (
    <div ref={root} data-slot="timed-undo" className={cn('w-full', className)} {...props}>
      <p role="status" className="sr-only">
        {waiting && (
          <>
            {label}. {stopLabel} within {whole} seconds.
          </>
        )}
      </p>
      {waiting ? (
        <div className="relative flex min-h-control-lg items-center gap-3 overflow-clip rounded-md bg-muted py-1.5 pr-1.5 pl-4 text-sm">
          <span className="min-w-0 flex-1 py-1">
            <span className="font-medium">{label}</span>{' '}
            <span aria-hidden="true" className="whitespace-nowrap text-muted-foreground tabular-nums">
              in {seconds} s
            </span>
          </span>
          <span className="flex shrink-0 gap-1">
            {nowLabel && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setWaiting(false)
                  run.current()
                }}
              >
                {nowLabel}
              </Button>
            )}
            <Button
              data-stop=""
              variant="outline"
              size="sm"
              onClick={() => {
                setWaiting(false)
                onStop?.()
              }}
            >
              {stopLabel}
            </Button>
          </span>
          <span
            ref={line}
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand"
          />
        </div>
      ) : (
        children(start)
      )}
    </div>
  )
}
