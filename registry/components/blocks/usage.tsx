'use client'

import { Button } from '@/components/ui/button'
import { Meter } from '@/components/ui/meter'
import { Skeleton } from '@/components/ui/skeleton'
import { useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface UsageItem {
  id: string
  /** What is counted: Transcribed audio, Storage, Seats. */
  label: string
  used: number
  limit: number
  /** Writes an amount, such as "38 h". */
  format?: (amount: number) => string
  /** What happens at the limit, as a full sentence. People fear this most, so never leave it out. */
  atLimit: string
  /** For things that do not start again each period, such as storage. */
  stays?: boolean
  /** Who or what used the most, highest first. */
  parts?: { label: string; amount: number }[]
}

export interface UsageProps {
  /** Name of the plan. */
  plan: string
  /** First day of the period, and the moment the counts start again. */
  from: Date
  reset: Date
  items: UsageItem[]
  onChangePlan?: () => void
  now?: Date
  locale?: string
  loading?: boolean
  className?: string
}

/** How far through the period we are, and the day the limit is reached if use goes on like this. */
export function pace({
  used,
  limit,
  from,
  reset,
  now,
}: Pick<UsageItem, 'used' | 'limit'> & Pick<UsageProps, 'from' | 'reset'> & { now: Date }) {
  const through = Math.min(1, Math.max(0, (+now - +from) / (+reset - +from || 1)))
  const full = used >= limit
  // The first day says too little to guess from.
  const early = +now - +from < 86_400_000
  const end = !full && !early && used > 0 ? new Date(+from + ((+now - +from) * limit) / used) : undefined
  return { through, full, runsOut: end && end < reset ? end : undefined }
}

const plain = /* @__PURE__ */ new Intl.NumberFormat('en')

/** What is used of the plan, set against how much of the period has gone by. */
export function Usage({
  plan,
  from,
  reset,
  items,
  onChangePlan,
  now: given,
  locale = 'en-GB',
  loading,
  className,
}: UsageProps) {
  const now = useNow(given, 0)
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
  const left = now && Math.max(0, Math.ceil((+reset - +now) / 86_400_000))
  return (
    <section
      data-slot="usage"
      aria-label="Usage"
      aria-busy={loading || undefined}
      className={cn('@container w-full', className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b pb-4">
        <div className="grid gap-0.5">
          <h2 className="font-semibold text-lg">Usage on the {plan} plan</h2>
          <p className="text-muted-foreground text-sm tabular-nums">
            Starts again on {day.format(reset)}
            {left !== undefined && `, in ${left} ${left === 1 ? 'day' : 'days'}`}
          </p>
        </div>
        {onChangePlan && (
          <Button variant="outline" size="sm" onClick={onChangePlan}>
            Change plan
          </Button>
        )}
      </header>
      <ul className="divide-y divide-border">
        {loading
          ? [0, 1, 2].map((i) => (
              <li key={i} className="grid gap-3 py-6">
                <Skeleton shape="text" className="max-w-48" />
                <Skeleton className="h-2" />
                <Skeleton shape="text" className="max-w-72" />
              </li>
            ))
          : items.map((item) => {
              const write = item.format ?? ((n: number) => plain.format(n))
              // How fast it goes is a question of how much time has gone by.
              const known = !item.stays && now
              const { through, full, runsOut } = pace({ ...item, from, reset, now: now ?? from })
              const tight = !full && known && runsOut
              return (
                <li key={item.id} className="grid gap-x-10 gap-y-4 py-6 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
                  <div className="grid content-start gap-1">
                    <Meter
                      label={item.label}
                      value={item.used}
                      max={item.limit}
                      format={(v, m) => `${write(v)} of ${write(m)}`}
                      // The words below say more than the short note of the meter.
                      warnText=""
                      dangerText=""
                      warnAt={tight ? Math.min(0.75, item.used / item.limit) : 0.85}
                      dangerAt={1}
                      className="[&>div:first-child>span:first-child]:text-base"
                    />
                    {known && (
                      <div aria-hidden className="relative h-5 text-muted-foreground text-xs">
                        <span
                          className="absolute top-0 h-1.5 w-px bg-foreground"
                          style={{ left: `${through * 100}%` }}
                        />
                        <span
                          className="absolute top-1.5"
                          style={{
                            left: `${through * 100}%`,
                            translate: through < 0.08 ? '0' : through > 0.92 ? '-100%' : '-50%',
                          }}
                        >
                          Today
                        </span>
                      </div>
                    )}
                    <p className="max-w-[60ch] pt-1 text-sm">
                      <span
                        className={cn(
                          'font-medium',
                          full && 'text-destructive-text',
                          tight && 'text-warning-text',
                        )}
                      >
                        {full
                          ? 'The limit is reached. '
                          : tight
                            ? `At this pace it is used up on ${day.format(tight)}. `
                            : known
                              ? `Lasts until ${day.format(reset)} at this pace. `
                              : `${write(item.limit - item.used)} left. `}
                      </span>
                      <span className="text-muted-foreground">
                        {full ? item.atLimit : `At the limit: ${item.atLimit}`}
                      </span>
                    </p>
                  </div>
                  {item.parts && item.parts.length > 0 && (
                    <dl className="grid content-start gap-1.5 text-sm">
                      {item.parts.map((p) => (
                        <div key={p.label} className="flex items-baseline justify-between gap-4">
                          <dt className="truncate text-muted-foreground">{p.label}</dt>
                          <dd className="tabular-nums">{write(p.amount)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </li>
              )
            })}
      </ul>
    </section>
  )
}
