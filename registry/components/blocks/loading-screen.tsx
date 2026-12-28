'use client'

import { WarningIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export interface LoadJob {
  /** Said while it runs: "Reading the map". */
  label: string
  /** What it brings, as the start of a sentence: "The yard". Said when it fails. */
  what: string
  /** How much of the wait it is, against the others. Megabytes are a good measure. */
  weight?: number
  /** Call `report` with 0 to 1 when the job knows how far it is. */
  run: (report: (share: number) => void) => Promise<unknown>
}

/** Runs the jobs one after another and counts only what is really done. */
export function useLoading(jobs: LoadJob[]) {
  const list = useRef(jobs)
  const [turn, setTurn] = useState(0)
  const [state, setState] = useState<{ value: number; step?: string; failed?: string; ready: boolean }>({
    value: 0,
    ready: false,
  })
  // `turn` starts it again after a failure.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    let live = true
    const all = list.current.reduce((n, j) => n + (j.weight ?? 1), 0) || 1
    const go = async () => {
      let done = 0
      for (const job of list.current) {
        const weight = job.weight ?? 1
        const before = done
        const at = (share: number) =>
          live &&
          setState({ value: (before + weight * Math.min(1, share)) / all, step: job.label, ready: false })
        at(0)
        try {
          await job.run(at)
        } catch {
          if (live) setState({ value: before / all, failed: job.what, ready: false })
          return
        }
        if (!live) return
        done += weight
      }
      setState({ value: 1, ready: true })
    }
    go()
    return () => {
      live = false
    }
  }, [turn])
  const retry = useCallback(() => setTurn((t) => t + 1), [])
  return { ...state, retry }
}

export interface LoadingScreenProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  /** Where the player is going. */
  title: ReactNode
  /** What happened last, for someone who comes back after a week. */
  line?: ReactNode
  /** 0 to 1, and only what is true. `null` when it cannot be known. */
  value: number | null
  /** What is being loaded now. */
  step?: string
  /** Everything is there. The screen waits for a press, so nobody misses the start. */
  ready?: boolean
  onStart?: () => void
  /** What did not arrive, as the start of a sentence: "The yard" becomes "The yard could not be loaded." */
  failed?: string
  /** What to do when that happens. */
  help?: ReactNode
  onRetry?: () => void
  /** Shown one at a time. They change by a press and never by themselves. */
  tips?: string[]
  /** A still picture of the place. */
  media?: ReactNode
}

/** Covers the wait for a level: where you are going, how far it is, one useful thing to read. */
export function LoadingScreen({
  title,
  line,
  value,
  step,
  ready,
  onStart,
  failed,
  help = 'Try again. If it happens twice, check your connection.',
  onRetry,
  tips = [],
  media,
  className,
  ...props
}: LoadingScreenProps) {
  const [tip, setTip] = useState(0)
  const main = useRef<HTMLButtonElement>(null)
  const waits = Boolean((ready && onStart) || (failed && onRetry))
  useEffect(() => {
    if (waits) main.current?.focus({ preventScroll: true })
  }, [waits])
  useGamepad((button) => {
    if (button === 'confirm' && waits) (failed ? onRetry : onStart)?.()
    else if (button === 'right' && tips.length) setTip((t) => (t + 1) % tips.length)
    else if (button === 'left' && tips.length) setTip((t) => (t - 1 + tips.length) % tips.length)
  })

  return (
    <section
      data-slot="loading-screen"
      aria-label="Loading"
      aria-busy={!ready && !failed}
      className={cn(
        'relative isolate flex min-h-[36rem] flex-col justify-between gap-12 overflow-hidden bg-background p-6 text-foreground sm:p-12',
        className,
      )}
      {...props}
    >
      {media && (
        <>
          <div aria-hidden className="absolute inset-0 -z-20">
            {media}
          </div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-background/70" />
        </>
      )}
      <div className="max-w-xl">
        <h2 className="type-display text-balance text-5xl">{title}</h2>
        {line && <p className="mt-4 max-w-[46ch] text-lg text-muted-foreground">{line}</p>}
      </div>
      <div className="grid gap-8">
        {tips.length > 0 && (
          <div className="flex max-w-xl flex-col items-start gap-1">
            <p className="min-h-14 max-w-[52ch]" aria-live="polite">
              {tips[tip % tips.length]}
            </p>
            {tips.length > 1 && (
              <Button variant="link" onClick={() => setTip((tip + 1) % tips.length)}>
                Another tip
              </Button>
            )}
          </div>
        )}
        <div className="grid min-h-control-lg grid-cols-[1fr_auto] items-center gap-6">
          {ready ? (
            <p role="status" className="text-lg">
              Everything is loaded.
            </p>
          ) : failed ? (
            <div className="col-span-2 flex max-w-xl flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-background/80 p-5">
              <div role="alert" className="min-w-0 flex-1 basis-56">
                <p className="flex gap-2.5 font-semibold text-lg">
                  <WarningIcon
                    aria-hidden
                    weight="bold"
                    className="mt-1 size-5 shrink-0 text-destructive-text"
                  />
                  {failed} could not be loaded.
                </p>
                <p className="mt-1 text-muted-foreground">{help}</p>
              </div>
              {onRetry && (
                <Button ref={main} size="lg" onClick={onRetry}>
                  Try again
                </Button>
              )}
            </div>
          ) : (
            <Progress
              value={value === null ? null : Math.round(value * 100)}
              label={step ?? 'Loading'}
              showValue
              className="col-span-2"
            />
          )}
          {ready && onStart && (
            <Button ref={main} size="lg" onClick={onStart}>
              Start
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
