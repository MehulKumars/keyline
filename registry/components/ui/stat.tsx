'use client'

import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { Sparkline } from '@/components/ui/sparkline'
import { cn } from '@/lib/cn'

export interface StatProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string
  value: ReactNode
  change?: {
    /** Written out, such as "12% up on last month". */
    text: string
    direction: 'up' | 'down' | 'flat'
    /** Whether this is good news. A rise is not always good. */
    tone?: 'good' | 'bad' | 'neutral'
  }
  /** Draws a small line of the history beside the figure. */
  data?: number[]
}

const ARROW = { up: ArrowUpRightIcon, down: ArrowDownRightIcon, flat: ArrowRightIcon }

/** One figure that matters, with what changed. One or a few per screen, not a wall of them. */
export function Stat({ label, value, change, data, className, ...props }: StatProps) {
  const Arrow = change && ARROW[change.direction]
  return (
    <div
      data-slot="stat"
      className={cn('flex min-w-0 flex-wrap items-end justify-between gap-4', className)}
      {...props}
    >
      <dl className="grid min-w-0 gap-1">
        <dt className="text-muted-foreground text-sm">{label}</dt>
        <dd className="wrap-break-word font-semibold text-3xl">{value}</dd>
        {change && Arrow && (
          <dd
            className={cn(
              'flex items-center gap-1 text-sm',
              change.tone === 'good'
                ? 'text-success-text'
                : change.tone === 'bad'
                  ? 'text-destructive-text'
                  : 'text-muted-foreground',
            )}
          >
            <Arrow aria-hidden weight="bold" className="size-3.5 shrink-0" />
            {change.text}
          </dd>
        )}
      </dl>
      {data && <Sparkline data={data} label={`${label} over time`} className="mb-1 h-10 w-32" />}
    </div>
  )
}
