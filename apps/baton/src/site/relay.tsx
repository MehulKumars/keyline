import { cn } from '@/lib/cn'
import { firstName, person } from '../data/store'
import type { Holder } from '../data/types'

export interface Leg {
  who: Holder
  days: number
  /** What this person did with it. */
  did?: string
}

/** The trail of one issue, large. The bars are as long as the time they stand for. */
export function Relay({
  legs,
  of,
  open,
  draw,
  className,
}: {
  legs: Leg[]
  /** Days in the whole width. Left out, the legs fill it. */
  of?: number
  open?: boolean
  draw?: boolean
  className?: string
}) {
  const total = legs.reduce((n, leg) => n + leg.days, 0)
  let before = 0
  return (
    <ol
      className={cn('flex max-sm:w-full! max-sm:flex-col max-sm:gap-4 sm:gap-1', className)}
      style={{ width: of ? `${Math.min(100, (total / of) * 100)}%` : undefined }}
    >
      {legs.map((leg, i) => {
        const color = person(leg.who)?.color
        const start = before / total
        before += leg.days
        const last = i === legs.length - 1
        return (
          <li
            key={i}
            className="grid min-w-0 content-start gap-3 max-sm:grid-cols-[1rem_minmax(0,1fr)] sm:basis-0"
            style={{ flexGrow: leg.days }}
          >
            <span
              aria-hidden
              className={cn(
                'h-full min-h-10 max-sm:w-3 max-sm:rounded-full sm:h-7 sm:min-h-0',
                i === 0 && 'sm:rounded-l-full',
                last && 'sm:rounded-r-full',
                color ? 'bg-(--who)' : 'unheld',
                color && !(last && open) && 'opacity-55',
                draw && 'relay-leg',
              )}
              style={{
                ['--who' as string]: color,
                ['--from' as string]: `${Math.round(start * 1400)}ms`,
                ['--for' as string]: `${Math.round((leg.days / total) * 1400)}ms`,
              }}
            />
            <span className="grid min-w-0 gap-0.5 pr-3 text-sm">
              <span className="font-semibold">
                {firstName(leg.who)}
                <span className="font-normal text-muted-foreground">
                  , {leg.days} {leg.days === 1 ? 'day' : 'days'}
                </span>
              </span>
              {leg.did && <span className="text-muted-foreground">{leg.did}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
