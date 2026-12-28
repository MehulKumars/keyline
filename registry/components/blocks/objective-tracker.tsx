'use client'

import { CheckIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface Objective {
  id: string
  label: string
  done?: boolean
  /** Things to collect: how many so far and how many in all. */
  count?: [have: number, of: number]
  /** Nice to have. Stands last and says so. */
  optional?: boolean
  /** Where or how far, such as "12 m" or "Behind you". */
  away?: ReactNode
}

export interface ObjectiveTrackerProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** The larger aim the steps belong to. */
  title: string
  steps: Objective[]
  /** Only the step that is next, for quiet moments. */
  brief?: boolean
}

/** What to do now, in the corner of a game. The next step is bright, the rest waits. Changes are read out. */
export function ObjectiveTracker({ title, steps, brief, className, ...props }: ObjectiveTrackerProps) {
  const next = steps.find((s) => !s.done && !s.optional) ?? steps.find((s) => !s.done)
  const list = [...steps.filter((s) => !s.optional), ...steps.filter((s) => s.optional)]
  const shown = brief ? list.filter((s) => s === next) : list

  // The first list is already on the screen. Only what changes after that is said.
  const [said, setSaid] = useState('')
  const before = useRef(steps)
  useEffect(() => {
    const old = new Map(before.current.map((s) => [s.id, s]))
    const done = steps.filter((s) => s.done && old.get(s.id)?.done === false)
    const fresh = steps.filter((s) => !old.has(s.id))
    if (done.length || fresh.length)
      setSaid(
        [...done.map((s) => `Done: ${s.label}.`), ...fresh.map((s) => `New: ${s.label}.`)].join(' ') +
          (done.length && next ? ` Next: ${next.label}.` : ''),
      )
    before.current = steps.map((s) => ({ ...s, done: Boolean(s.done) }))
  }, [steps, next])

  return (
    <section
      data-slot="objective-tracker"
      aria-label="What to do"
      className={cn('w-full max-w-72 text-foreground text-sm', className)}
      {...props}
    >
      <h3 className="text-balance font-semibold text-base">{title}</h3>
      <ul className="mt-2.5 grid gap-2">
        {shown.map((s) => (
          <li
            key={s.id}
            aria-current={s === next ? 'step' : undefined}
            className={cn(
              'grid grid-cols-[1rem_1fr_auto] gap-x-2.5 transition-colors duration-panel',
              s !== next && 'text-muted-foreground',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'mt-0.5 grid size-4 place-items-center border',
                s.done
                  ? 'border-transparent bg-brand text-brand-foreground'
                  : s === next
                    ? 'border-foreground'
                    : 'border-border-strong',
              )}
            >
              {s.done && <CheckIcon weight="bold" className="size-3" />}
            </span>
            <span className={cn('min-w-0', s.done && 'line-through decoration-1')}>
              {s.label}
              {s.optional && !s.done && <span className="text-muted-foreground"> (if you like)</span>}
              {s.done && <span className="sr-only"> (done)</span>}
            </span>
            {!s.done && (s.count || s.away) && (
              <span className="text-right tabular-nums">
                {s.count ? `${s.count[0]} of ${s.count[1]}` : s.away}
              </span>
            )}
          </li>
        ))}
      </ul>
      {!next && steps.length > 0 && <p className="mt-2.5">All done here.</p>}
      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  )
}
