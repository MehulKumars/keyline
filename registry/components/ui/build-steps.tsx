'use client'

import { ArrowClockwiseIcon, CaretRightIcon, CheckIcon, MinusIcon, XIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export interface BuildStep {
  id: string
  name: string
  state: 'waiting' | 'running' | 'done' | 'failed' | 'skipped'
  /** Seconds it took. While it runs, the seconds so far: the clock goes on from there. */
  seconds?: number
  /** What it printed. */
  output?: string
  /** One sentence beside the name: why it was skipped, or what failed. */
  note?: string
}

export interface BuildStepsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  steps: BuildStep[]
  /** Shows a retry button on a step that failed. Return a promise and the button waits for it. */
  onRetry?: (step: BuildStep) => unknown
}

const words = { waiting: 'Waiting', running: 'Running', done: 'Done', failed: 'Failed', skipped: 'Skipped' }

/** `48 s`, `2 min 05 s` */
export function duration(seconds: number) {
  if (seconds < 60) return `${seconds < 10 && seconds % 1 ? seconds.toFixed(1) : Math.round(seconds)} s`
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)} min ${String(whole % 60).padStart(2, '0')} s`
}

function Running({ from }: { from: number }) {
  const [more, setMore] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => setMore(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])
  return duration(Math.floor(from) + more)
}

function Mark({ state }: { state: BuildStep['state'] }) {
  if (state === 'running') return <Spinner className="size-4 text-brand-text" />
  if (state === 'done') return <CheckIcon weight="bold" className="size-4 text-success-text" />
  if (state === 'failed') return <XIcon weight="bold" className="size-4 text-destructive-text" />
  if (state === 'skipped') return <MinusIcon weight="bold" className="size-4 text-muted-foreground" />
  return <span className="size-2 rounded-full border border-border-strong" />
}

function Step({ step, onRetry }: { step: BuildStep; onRetry?: BuildStepsProps['onRetry'] }) {
  const id = useId()
  /** Until someone decides, the step that failed is the one that is open. */
  const [wanted, setWanted] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const open = Boolean(step.output) && (wanted ?? step.state === 'failed')
  const failed = step.state === 'failed'

  async function retry() {
    setBusy(true)
    try {
      await onRetry?.(step)
    } finally {
      setBusy(false)
    }
  }

  const row = (
    <>
      <CaretRightIcon
        aria-hidden
        className={cn(
          'size-3 shrink-0 text-muted-foreground transition-[rotate] duration-quick motion-reduce:transition-none',
          open && 'rotate-90',
          !step.output && 'invisible',
        )}
      />
      <span className="grid size-4 shrink-0 place-items-center">
        <Mark state={step.state} />
      </span>
      <span className="sr-only">{words[step.state]}:</span>
      <span className="min-w-0 flex-1 text-left">
        <span
          className={cn(
            'wrap-break-word',
            step.state === 'waiting' || step.state === 'skipped' ? 'text-muted-foreground' : 'font-medium',
          )}
        >
          {step.name}
        </span>
        {step.note && (
          <span className={cn('block', failed ? 'text-destructive-text' : 'text-muted-foreground')}>
            {step.note}
          </span>
        )}
      </span>
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {step.state === 'running' ? (
          <Running from={step.seconds ?? 0} />
        ) : step.seconds !== undefined ? (
          duration(step.seconds)
        ) : null}
      </span>
    </>
  )
  const rowClass = 'flex min-h-11 min-w-0 flex-1 items-center gap-2.5 px-3 py-2'

  return (
    <li data-slot="build-step" data-state={step.state} className="not-first:border-border not-first:border-t">
      <div className="flex items-center">
        {step.output ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            className={cn(rowClass, 'transition-colors duration-quick -outline-offset-2 hover:bg-accent')}
            onClick={() => setWanted(!open)}
          >
            {row}
          </button>
        ) : (
          <div className={rowClass}>{row}</div>
        )}
        {failed && onRetry && (
          <Button
            variant="outline"
            size="sm"
            className="mr-2"
            loading={busy}
            aria-label={`Retry ${step.name}`}
            onClick={retry}
          >
            <ArrowClockwiseIcon />
            Retry
          </Button>
        )}
      </div>
      <div id={id} hidden={!open}>
        {open && step.output && (
          <div className="relative border-border border-t bg-sunken">
            <CopyButton
              value={step.output}
              label={`Copy the output of ${step.name}`}
              className="absolute top-1.5 right-1.5"
            />
            <pre
              // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
              tabIndex={0}
              className="max-h-72 overflow-auto py-3 pr-12 pl-4 font-mono text-xs -outline-offset-2 sm:pl-13"
            >
              {step.output.replace(/\n$/, '')}
            </pre>
          </div>
        )}
      </div>
    </li>
  )
}

/** The steps of one run in order. The one that failed starts open, everything else folded. */
export function BuildSteps({ steps, onRetry, className, ...props }: BuildStepsProps) {
  return (
    <ol
      data-slot="build-steps"
      className={cn('panel w-full min-w-0 overflow-hidden text-sm', className)}
      {...props}
    >
      {steps.map((step) => (
        <Step key={step.id} step={step} onRetry={onRetry} />
      ))}
    </ol>
  )
}
