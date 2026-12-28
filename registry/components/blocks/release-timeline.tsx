import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface Milestone {
  /** A date, a season, or "When it is ready". */
  when: string
  title: string
  text?: ReactNode
  state: 'done' | 'now' | 'next'
}

export interface ReleaseTimelineProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  milestones: Milestone[]
}

const SAY = { done: 'Done: ', now: 'Now: ', next: 'Later: ' }

/** The way to release on one line: what is out, where the work is now, what comes after. Upright on phones. */
export function ReleaseTimeline({ title, milestones, className, ...props }: ReleaseTimelineProps) {
  return (
    <section data-slot="release-timeline" className={cn('w-full', className)} {...props}>
      <h2 className="type-display text-4xl">{title}</h2>
      <ol className="mt-10 lg:grid lg:auto-cols-fr lg:grid-flow-col">
        {milestones.map((m, i) => (
          <li
            key={m.title}
            className="relative grid gap-1 pb-10 pl-8 last:pb-0 lg:content-start lg:pt-9 lg:pr-8 lg:pb-0 lg:pl-0"
          >
            {i < milestones.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-3 bottom-0 left-[0.4375rem] w-0.5 lg:top-[0.4375rem] lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-full',
                  m.state === 'done' ? 'bg-brand' : 'bg-border',
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                'absolute top-1.5 left-0 size-4 rounded-full border-2 bg-background lg:top-0',
                m.state === 'done' && 'border-brand bg-brand',
                m.state === 'now' && 'border-[5px] border-brand',
                m.state === 'next' && 'border-border-strong',
              )}
            />
            <p
              className={cn(
                'text-sm',
                m.state === 'now' ? 'font-medium text-brand-text' : 'text-muted-foreground',
              )}
            >
              {m.when}
            </p>
            <h3 className="font-semibold text-lg">
              <span className="sr-only">{SAY[m.state]}</span>
              {m.title}
            </h3>
            {m.text && <p className="max-w-[40ch] text-muted-foreground">{m.text}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
