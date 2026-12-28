'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { cn } from '@/lib/cn'

export interface OnboardingStep {
  id: string
  /** A question or a task in the person's words. */
  title: string
  /** Why it is asked, or what it changes. */
  description?: ReactNode
  /** Fields. Give each Field a `name`: the values are handed over at the end. */
  content: ReactNode
  /** Lets the person go on without filling it in. */
  optional?: boolean
  /** The word on the button. Defaults to Continue, and to `finishLabel` on the last step. */
  action?: string
}

export type OnboardingValues = Record<string, Record<string, unknown>>

export interface OnboardingStepsProps {
  steps: OnboardingStep[]
  /** All values, keyed by step id and field name. Skipped steps are left out. */
  onFinish: (values: OnboardingValues) => Promise<unknown> | undefined
  /** Called after every finished step, for saving as they go. */
  onStep?: (id: string, values: Record<string, unknown> | null) => void
  finishLabel?: string
  /** What the set-up is making, filling in as they answer. Hidden on phones. */
  preview?: ReactNode
  defaultStep?: number
  className?: string
}

/**
 * Every step stays in the page once visited, only hidden, so going back finds
 * everything as it was typed.
 */
export function OnboardingSteps({
  steps,
  onFinish,
  onStep,
  finishLabel = 'Finish',
  preview,
  defaultStep = 0,
  className,
}: OnboardingStepsProps) {
  const [at, setAt] = useState(defaultStep)
  const [reached, setReached] = useState(defaultStep)
  const [values, setValues] = useState<OnboardingValues>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the step changes
  useEffect(() => {
    if (moved.current) root.current?.querySelector<HTMLElement>('[data-step]:not([hidden]) h2')?.focus()
  }, [at])

  const go = (next: number) => {
    moved.current = true
    setAt(next)
    setReached(Math.max(reached, next))
  }

  async function next(step: OnboardingStep, answer: Record<string, unknown> | null) {
    const { [step.id]: _old, ...rest } = values
    const all = answer ? { ...rest, [step.id]: answer } : rest
    setValues(all)
    onStep?.(step.id, answer)
    if (at < steps.length - 1) return go(at + 1)
    setBusy(true)
    setFailed(false)
    try {
      await onFinish(all)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      ref={root}
      data-slot="onboarding-steps"
      className={cn(
        'grid w-full gap-x-16',
        preview ? 'max-w-4xl md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]' : 'max-w-lg',
        className,
      )}
    >
      <div className="grid content-start gap-8">
        <div className="grid gap-2">
          <div
            role="progressbar"
            aria-label="Set-up"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={at + 1}
            aria-valuetext={`Step ${at + 1} of ${steps.length}: ${steps[at]?.title}`}
            className="flex gap-1"
          >
            {steps.map((step, i) => (
              <span
                key={step.id}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-panel',
                  i <= at ? 'bg-active' : 'bg-secondary-hover',
                )}
              />
            ))}
          </div>
          <p aria-hidden className="text-muted-foreground text-xs tabular-nums">
            Step {at + 1} of {steps.length}
          </p>
        </div>

        {steps.map((step, i) => {
          if (i > reached) return null
          const last = i === steps.length - 1
          return (
            <Form
              key={step.id}
              data-step={step.id}
              hidden={i !== at}
              className="gap-7 transition-opacity duration-base ease-out starting:opacity-0 [&[hidden]]:hidden"
              onFormSubmit={(answer) => next(step, answer)}
            >
              <div className="grid gap-1.5">
                <h2 tabIndex={-1} className="font-semibold text-2xl outline-none">
                  {step.title}
                </h2>
                {step.description && (
                  <p className="max-w-[52ch] text-muted-foreground text-sm">{step.description}</p>
                )}
              </div>
              <div className="grid gap-4">{step.content}</div>
              {failed && last && (
                <p role="alert" className="text-destructive-text text-sm">
                  The server did not answer. Your answers are still here. Check the connection and try again.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 border-t pt-5">
                {i > 0 && (
                  <Button variant="ghost" className="-ml-3.5" disabled={busy} onClick={() => go(i - 1)}>
                    Back
                  </Button>
                )}
                <div className="ml-auto flex gap-2">
                  {step.optional && (
                    <Button variant="ghost" disabled={busy} onClick={() => next(step, null)}>
                      Skip
                    </Button>
                  )}
                  <Button type="submit" loading={busy && last}>
                    {step.action ?? (last ? finishLabel : 'Continue')}
                  </Button>
                </div>
              </div>
            </Form>
          )
        })}
      </div>
      {preview && <div className="hidden self-start md:block">{preview}</div>}
    </div>
  )
}
