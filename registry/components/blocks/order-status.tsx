'use client'

import { CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { Timeline, TimelineItem } from '@/components/ui/timeline'
import { cn } from '@/lib/cn'

export interface OrderStep {
  title: string
  /** As people say it: "Today, 14:20", or "Expected Wednesday". */
  time?: string
  dateTime?: string
  detail?: ReactNode
}

export interface OrderStatusProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** The answer, as a sentence: "Your parcel arrives on Wednesday". */
  title: string
  /** What is happening right now and whether the person has to do anything. */
  now: ReactNode
  steps: OrderStep[]
  /** Which step is going on. The ones before it are done. */
  current: number
  /** Something is wrong and it needs the person. */
  trouble?: boolean
  /** Order number, address, what was paid. */
  facts?: { label: string; value: ReactNode }[]
  action?: ReactNode
  /** What is in it. */
  children?: ReactNode
}

/** An order after it was placed: the answer first, then how far it has come. */
export function OrderStatus({
  title,
  now,
  steps,
  current,
  trouble,
  facts = [],
  action,
  children,
  className,
  ...props
}: OrderStatusProps) {
  return (
    <section
      data-slot="order-status"
      className={cn(
        'mx-auto grid w-full max-w-5xl items-start gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_18rem]',
        className,
      )}
      {...props}
    >
      <div className="grid gap-6">
        <div className="grid gap-3">
          <h1 className="type-display max-w-[16ch] text-balance text-5xl">{title}</h1>
          <p className={cn('max-w-[56ch] text-lg', trouble ? 'text-warning-text' : 'text-muted-foreground')}>
            {now}
          </p>
        </div>
        {action && <div className="flex flex-wrap gap-2">{action}</div>}
        {(children || facts.length > 0) && (
          <div className="mt-4 grid gap-6 border-t pt-6">
            {children}
            {facts.length > 0 && (
              <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-muted-foreground">{f.label}</dt>
                    <dd className="font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </div>
      <div className="max-md:border-t max-md:pt-6 md:pt-3">
        <Steps steps={steps} current={current} trouble={trouble} />
      </div>
    </section>
  )
}

function Steps({ steps, current, trouble }: Pick<OrderStatusProps, 'steps' | 'current' | 'trouble'>) {
  return (
    <Timeline aria-label="How far it is">
      {steps.map((step, i) => {
        const done = i < current
        const here = i === current
        return (
          <TimelineItem
            key={step.title}
            aria-current={here ? 'step' : undefined}
            title={
              <span
                className={cn(here && 'font-semibold', i > current && 'font-normal text-muted-foreground')}
              >
                {step.title}
                {done && <span className="sr-only">, done</span>}
              </span>
            }
            time={step.time}
            dateTime={step.dateTime}
            tone={here ? (trouble ? 'warning' : 'brand') : 'neutral'}
            icon={
              done ? (
                <CheckIcon weight="bold" />
              ) : here ? (
                <span
                  className={cn(
                    'size-3 rounded-full bg-current ring-4',
                    trouble ? 'ring-warning-soft' : 'ring-brand-soft',
                  )}
                />
              ) : (
                <span className="size-2 rounded-full border border-current" />
              )
            }
          >
            {step.detail}
          </TimelineItem>
        )
      })}
    </Timeline>
  )
}
