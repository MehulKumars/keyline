'use client'

import { ArrowClockwiseIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

/** How far to pull before letting go refreshes, and how far the page stays down meanwhile. */
const TRIGGER = 64
const REST = 52

export interface PullRefreshProps {
  /** Fetches the new content. A rejected promise shows `failed` and keeps the old content. */
  onRefresh: () => Promise<unknown>
  /** Said while waiting: "Asking the stop". */
  busy?: string
  /** Said when it did not work. The old content stays. */
  failed?: string
  children: ReactNode
  className?: string
  /** The box that scrolls, for a TabBar or to scroll to the top. */
  ref?: Ref<HTMLDivElement>
}

/**
 * A scrolling screen that fetches again when it is pulled down from the top. On a keyboard the
 * first Tab stop is a button that does the same.
 */
export function PullRefresh({
  onRefresh,
  busy = 'Refreshing',
  failed = 'Could not refresh. What you see is from before.',
  children,
  className,
  ref,
}: PullRefreshProps) {
  const box = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => box.current as HTMLDivElement)
  const still = useReducedMotion()
  const y = useMotionValue(0)
  const turn = useTransform(y, [0, TRIGGER], [-180, 0])
  const show = useTransform(y, [12, 40], [0, 1])
  const [state, setState] = useState<'idle' | 'ready' | 'busy' | 'failed'>('idle')
  const live = useRef({ state, onRefresh })
  live.current = { state, onRefresh }

  const run = useRef(async () => {})
  run.current = async () => {
    if (live.current.state === 'busy') return
    const move = still ? { duration: 0 } : spring.settle
    setState('busy')
    animate(y, REST, move)
    try {
      await live.current.onRefresh()
      setState('idle')
    } catch {
      setState('failed')
    }
    animate(y, 0, move)
  }

  useEffect(() => {
    const el = box.current
    if (!el) return
    let from: { x: number; y: number } | null = null
    let pulling = false
    const start = (event: TouchEvent) => {
      const touch = event.touches[0]
      from =
        touch && event.touches.length === 1 && el.scrollTop <= 0 && live.current.state !== 'busy'
          ? { x: touch.clientX, y: touch.clientY }
          : null
      pulling = false
    }
    const move = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!from || !touch) return
      const down = touch.clientY - from.y
      if (!pulling) {
        // Up is scrolling, sideways belongs to rows that swipe.
        if (down < -4 || Math.abs(touch.clientX - from.x) > Math.abs(down)) {
          from = null
          return
        }
        if (down < 6) return
        pulling = true
      }
      event.preventDefault()
      // It gets heavier the further it goes.
      const eased = 120 * (1 - Math.exp(-Math.max(0, down) / 130))
      y.set(eased)
      setState(eased >= TRIGGER ? 'ready' : 'idle')
    }
    const end = () => {
      if (pulling) {
        if (y.get() >= TRIGGER) void run.current()
        else {
          setState('idle')
          animate(y, 0, spring.snap)
        }
      }
      from = null
      pulling = false
    }
    el.addEventListener('touchstart', start, { passive: true })
    // Not passive: the browser's own pull to reload has to be stopped.
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', end)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
    }
  }, [y])

  return (
    <div
      data-slot="pull-refresh"
      data-state={state}
      className={cn('relative min-h-0 flex-1 overflow-hidden', className)}
    >
      <motion.div
        aria-hidden
        style={{ opacity: show }}
        className="absolute inset-x-0 top-0 flex h-13 items-center justify-center gap-2 text-muted-foreground text-sm"
      >
        {state === 'busy' ? (
          <Spinner />
        ) : (
          <motion.span style={{ rotate: still ? 0 : turn }}>
            <ArrowClockwiseIcon weight="bold" className="size-4" />
          </motion.span>
        )}
        {state === 'busy' ? busy : state === 'ready' ? 'Let go to refresh' : 'Pull to refresh'}
      </motion.div>
      <motion.div style={{ y }} className="relative h-full bg-background">
        <div ref={box} className="h-full overflow-y-auto overscroll-y-contain">
          <Button
            size="sm"
            variant="outline"
            onClick={() => void run.current()}
            className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-1/2 focus-visible:z-20 focus-visible:-translate-x-1/2 focus-visible:bg-background focus-visible:px-3"
          >
            Refresh
          </Button>
          <p role="status" className="sr-only">
            {state === 'busy' ? busy : ''}
          </p>
          {state === 'failed' && (
            <div
              role="alert"
              className="flex items-center gap-2.5 border-b bg-destructive-soft py-2 pr-2 pl-5 text-destructive-text text-sm"
            >
              <WarningCircleIcon aria-hidden weight="fill" className="size-4.5 shrink-0" />
              <span className="flex-1 text-pretty">{failed}</span>
              <Button size="sm" variant="ghost" className="hit-area" onClick={() => void run.current()}>
                Try again
              </Button>
            </div>
          )}
          {children}
        </div>
      </motion.div>
    </div>
  )
}
