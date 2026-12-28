'use client'

import { CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export interface Step {
  title: string
  description?: string
}

export interface StepperProps extends ComponentProps<'ol'> {
  steps: Step[]
  /** Index of the step being done. Use steps.length when all are done. */
  current: number
  /** A horizontal stepper turns vertical when its box is narrow. */
  orientation?: 'horizontal' | 'vertical'
}

export function Stepper({ steps, current, orientation = 'horizontal', className, ...props }: StepperProps) {
  const row = orientation === 'horizontal'
  return (
    <div className="@container w-full">
      <ol data-slot="stepper" className={cn('flex flex-col', row && '@lg:flex-row', className)} {...props}>
        {steps.map((step, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'upcoming'
          const last = i === steps.length - 1
          return (
            <li
              key={step.title}
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cn(
                'flex min-w-0 gap-3',
                row && '@lg:flex-1 @lg:flex-col @lg:gap-2',
                row && last && '@lg:flex-none',
              )}
            >
              <div
                aria-hidden
                className={cn('flex flex-col items-center gap-1', row && '@lg:flex-row @lg:gap-2')}
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full font-medium text-xs tabular-nums',
                    state === 'done' && 'bg-active text-active-foreground',
                    state === 'current' && 'border-2 border-active text-brand-text',
                    state === 'upcoming' && 'border border-input text-muted-foreground',
                  )}
                >
                  {state === 'done' ? <CheckIcon weight="bold" className="size-3.5" /> : i + 1}
                </span>
                {!last && (
                  <span
                    className={cn(
                      'mb-1 min-h-4 w-px flex-1',
                      state === 'done' ? 'bg-active' : 'bg-border',
                      row && '@lg:mr-2 @lg:mb-0 @lg:h-px @lg:min-h-0 @lg:w-auto',
                    )}
                  />
                )}
              </div>
              <div
                className={cn(
                  // The title sits level with the number beside it, in every theme.
                  'wrap-break-word min-w-0 pt-[calc((--spacing(7)-1lh)/2)] pb-4 text-sm',
                  last && 'pb-0',
                  row && '@lg:pt-0 @lg:pr-4 @lg:pb-0',
                )}
              >
                <p className={cn('font-medium', state === 'upcoming' && 'text-muted-foreground')}>
                  <span className="sr-only">
                    {state === 'done' ? 'Done: ' : state === 'current' ? 'Current: ' : 'Upcoming: '}
                  </span>
                  {step.title}
                </p>
                {step.description && <p className="text-muted-foreground">{step.description}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
