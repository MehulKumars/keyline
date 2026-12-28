'use client'

import {
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
} from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/cn'

/** Where someone is in a row of steps, with play, back, forward and arrow keys. */
export function useSteps(
  count: number,
  { every = 1600, start = 0 }: { every?: number; start?: number } = {},
) {
  const last = Math.max(0, count - 1)
  const [at, setAt] = useState(Math.min(start, last))
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => {
        if (at >= last) setPlaying(false)
        else setAt(at + 1)
      },
      at >= last ? 0 : every,
    )
    return () => clearTimeout(timer)
  }, [playing, at, last, every])

  const go = (to: number) => {
    setPlaying(false)
    setAt(Math.max(0, Math.min(last, to)))
  }
  const toggle = () => {
    if (!playing && at >= last) setAt(0)
    setPlaying(!playing)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    // The slider has its own arrow keys.
    if (e.defaultPrevented || (e.target as HTMLElement).tagName === 'INPUT') return
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    go(to)
  }
  return { at, last, playing, go, toggle, onKeyDown }
}

export interface StepControlsProps extends ComponentProps<'div'> {
  steps: ReturnType<typeof useSteps>
}

/** The buttons under anything that is driven by `useSteps`. */
export function StepControls({ steps, className, ...props }: StepControlsProps) {
  const { at, last, playing, go, toggle } = steps
  const ended = at >= last && !playing
  return (
    <div data-slot="step-controls" className={cn('flex items-center gap-1', className)} {...props}>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Step back"
        disabled={at === 0}
        onClick={() => go(at - 1)}
      >
        <CaretLeftIcon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label={playing ? 'Pause' : ended ? 'Play again' : 'Play'}
        onClick={toggle}
      >
        {playing ? (
          <PauseIcon weight="fill" />
        ) : ended ? (
          <ArrowCounterClockwiseIcon />
        ) : (
          <PlayIcon weight="fill" />
        )}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Step forward"
        disabled={at === last}
        onClick={() => go(at + 1)}
      >
        <CaretRightIcon />
      </Button>
      <Slider
        thumbLabels={['Step']}
        formatValue={(n) => `Step ${n + 1}`}
        value={at}
        min={0}
        max={Math.max(1, last)}
        onValueChange={(to) => go(Array.isArray(to) ? to[0] : (to as number))}
        className="mx-3 min-w-0 flex-1"
      />
      <span className="shrink-0 text-muted-foreground text-sm tabular-nums">
        {at + 1} of {last + 1}
      </span>
    </div>
  )
}

export interface CodeStep {
  /** The line that runs in this step, starting at 1. */
  line: number
  /** What happens and why, in one sentence. */
  say: ReactNode
  /** Every variable that exists now, as it would be written in code. */
  values?: Record<string, string>
  /** Everything printed so far. */
  output?: string
}

export interface StepThroughProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  code: string
  steps: CodeStep[]
  /** A picture of the state, drawn again for every step. */
  draw?: (step: CodeStep, index: number) => ReactNode
  /** Milliseconds per step while playing. */
  every?: number
  /** The step to open with, starting at 0. */
  start?: number
}

/** Code that runs one step at a time, with what it knows beside it. */
export function StepThrough({
  title,
  code,
  steps: list,
  draw,
  every,
  start,
  className,
  ...props
}: StepThroughProps) {
  const steps = useSteps(list.length, { every, start })
  const current = useRef<HTMLSpanElement>(null)
  const box = useRef<HTMLPreElement>(null)
  const step = list[steps.at]
  const before = list[steps.at - 1]?.values ?? {}
  const names = [...new Set(list.flatMap((s) => Object.keys(s.values ?? {})))]
  const prints = list.some((s) => s.output !== undefined)

  // Long code: keep the running line in view without moving the page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the step changes
  useEffect(() => {
    const line = current.current
    const frame = box.current
    if (!line || !frame) return
    const top = line.offsetTop - frame.offsetTop
    if (top < frame.scrollTop + 24 || top > frame.scrollTop + frame.clientHeight - 48)
      frame.scrollTop = top - frame.clientHeight / 2
  }, [steps.at])

  if (!step) return null

  return (
    <section
      data-slot="step-through"
      aria-label={title}
      onKeyDown={steps.onKeyDown}
      className={cn('@container panel min-w-0 overflow-hidden rounded-xl', className)}
      {...props}
    >
      <div className="grid @2xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 bg-sunken @max-2xl:border-b @2xl:border-r">
          <h3 className="px-5 pt-4 font-semibold text-sm">{title}</h3>
          <pre
            ref={box}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
            tabIndex={0}
            className="mt-2 max-h-96 overflow-auto py-2 font-mono text-sm -outline-offset-2"
          >
            <code className="grid min-w-max">
              {code
                .replace(/\n$/, '')
                .split('\n')
                .map((text, i) => {
                  const on = step.line === i + 1
                  return (
                    <span
                      key={i}
                      ref={on ? current : undefined}
                      aria-current={on ? 'step' : undefined}
                      // Neutral on purpose: a red or pink line reads as a mistake to someone new.
                      className={cn(
                        'flex border-transparent border-l-3 py-0.5 pr-5',
                        on && 'border-active bg-accent',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'w-11 shrink-0 select-none pr-4 text-right tabular-nums',
                          on ? 'font-semibold' : 'text-muted-foreground',
                        )}
                      >
                        {i + 1}
                      </span>
                      {text || ' '}
                    </span>
                  )
                })}
            </code>
          </pre>
        </div>

        <div className="grid min-w-0 content-start gap-5 p-5">
          <p aria-live={steps.playing ? 'off' : 'polite'} className="min-h-[4.5em] text-pretty">
            {step.say}
          </p>
          {draw && <div>{draw(step, steps.at)}</div>}
          {names.length > 0 && (
            <dl className="grid gap-px font-mono text-sm">
              {names.map((name) => {
                const now = step.values?.[name]
                const changed = now !== undefined && now !== before[name]
                return (
                  <div
                    key={name}
                    className={cn(
                      '-mx-2 flex items-baseline justify-between gap-6 rounded-sm px-2 py-1 transition-colors duration-base',
                      changed && 'bg-accent',
                    )}
                  >
                    <dt className="shrink-0 text-muted-foreground">{name}</dt>
                    <dd className={cn('min-w-0 break-words text-right', changed && 'font-semibold')}>
                      {now ?? <span className="font-sans text-muted-foreground">not there yet</span>}
                      {changed && <span className="sr-only"> (changed)</span>}
                    </dd>
                  </div>
                )
              })}
            </dl>
          )}
          {prints && (
            <div>
              <p className="text-muted-foreground text-sm">On the screen</p>
              <pre className="mt-1 min-h-[3em] whitespace-pre-wrap font-mono text-sm">
                {step.output || <span className="font-sans text-muted-foreground">Nothing yet</span>}
              </pre>
            </div>
          )}
        </div>
      </div>
      <StepControls steps={steps} className="border-t px-3 py-2.5 pr-5" />
    </section>
  )
}
