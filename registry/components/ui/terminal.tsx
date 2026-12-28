'use client'

import { ArrowClockwiseIcon, SkipForwardIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export interface TerminalStep {
  /** What was typed. Without it the step is output only. */
  command?: string
  /** What was printed, exactly as it came out. */
  output?: string
  /** Colours the output. The words must still say what went wrong. */
  tone?: 'default' | 'success' | 'warning' | 'error'
  /** Shown before the command instead of the prompt of the whole session, for example `mysql>`. */
  prompt?: string
}

export interface TerminalProps extends Omit<ComponentProps<'figure'>, 'children'> {
  steps: TerminalStep[]
  /** Where this ran, such as a folder or a host. */
  title?: string
  prompt?: string
  /** Types the session out once when it comes into view. With reduced motion everything is there at once. */
  replay?: boolean
}

const tones = {
  default: 'text-muted-foreground',
  success: 'text-success-text',
  warning: 'text-warning-text',
  error: 'text-destructive-text',
}

/** A recorded session as plain text. Copy takes only the commands, never the prompt or the output. */
export function Terminal({ steps, title, prompt = '$', replay = false, className, ...props }: TerminalProps) {
  const root = useRef<HTMLElement>(null)
  const [run, setRun] = useState(0)
  /** How far the replay has got. `null` means all of it is shown. */
  const [at, setAt] = useState<{ step: number; chars: number } | null>(null)
  const script = useRef(steps)
  script.current = steps
  const commands = steps.flatMap((step) => step.command ?? []).join('\n')

  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` starts it again
  useEffect(() => {
    const box = root.current
    if (!replay || !box || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setTimeout>
    setAt({ step: 0, chars: 0 })
    function tick(step: number, chars: number) {
      const current = script.current[step]
      if (!current) return setAt(null)
      setAt({ step, chars })
      const typed = chars >= (current.command?.length ?? 0)
      timer = setTimeout(
        () => (typed ? tick(step + 1, 0) : tick(step, chars + 1)),
        typed ? (current.output ? 520 : 160) : 34,
      )
    }
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      seen.disconnect()
      timer = setTimeout(() => tick(0, 0), 300)
    })
    seen.observe(box)
    return () => {
      seen.disconnect()
      clearTimeout(timer)
    }
  }, [replay, run])

  return (
    <figure
      ref={root}
      data-slot="terminal"
      className={cn(
        'relative w-full min-w-0 overflow-hidden rounded-lg border border-border bg-sunken',
        className,
      )}
      {...props}
    >
      <figcaption
        className={cn(
          'flex items-center gap-1',
          title ? 'border-border border-b py-1.5 pr-1.5 pl-4' : 'absolute top-1.5 right-1.5 z-10',
        )}
      >
        {title && (
          <span className="min-w-0 flex-1 truncate font-mono text-muted-foreground text-xs" title={title}>
            {title}
          </span>
        )}
        {replay && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={at ? 'Show everything' : 'Play again'}
            onClick={() => (at ? setAt(null) : setRun(run + 1))}
          >
            {at ? <SkipForwardIcon /> : <ArrowClockwiseIcon />}
          </Button>
        )}
        {commands && <CopyButton value={commands} label="Copy the commands" />}
      </figcaption>
      <pre
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
        tabIndex={0}
        className={cn('overflow-x-auto px-4 py-3 font-mono text-sm -outline-offset-2', !title && 'pr-12')}
      >
        {steps.map((step, i) => {
          const waiting = at !== null && i > at.step
          const typing = at !== null && i === at.step
          const typed = typing ? (step.command ?? '').slice(0, at.chars) : step.command
          const hideOutput = waiting || (typing && at.chars < (step.command?.length ?? 0))
          return (
            // The space is kept while it plays, so the page below never moves.
            <div key={i} className={cn('not-first:mt-2', waiting && 'invisible')}>
              {step.command !== undefined && (
                <div className="wrap-break-word flex gap-2 whitespace-pre-wrap">
                  <span aria-hidden className="shrink-0 select-none text-muted-foreground">
                    {step.prompt ?? prompt}
                  </span>
                  <span className="relative min-w-0 font-medium">
                    <span className={cn(typing && 'invisible')}>{step.command}</span>
                    {typing && (
                      <span aria-hidden className="absolute inset-0">
                        {typed}
                        <span className="-mb-0.5 ml-px inline-block h-[1.1em] w-[0.55em] bg-foreground" />
                      </span>
                    )}
                  </span>
                </div>
              )}
              {step.output && (
                <div className={cn('min-w-max', tones[step.tone ?? 'default'], hideOutput && 'invisible')}>
                  {step.output.replace(/\n$/, '')}
                </div>
              )}
            </div>
          )
        })}
      </pre>
    </figure>
  )
}
