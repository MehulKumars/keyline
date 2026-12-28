import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { addUp, money } from '@/lib/money'

export interface BookingSummaryProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** What is booked: "Darkroom, one enlarger". */
  what: string
  /** Exact moment with its offset, or nothing while no time is chosen. */
  start?: string | null
  minutes: number
  timeZone: string
  /** Address or how to get in. */
  where: ReactNode
  /** What the price is made of. The total is added up from these. */
  prices: { label: string; amount: number }[]
  /** Until when it can be changed or cancelled, in plain words. */
  change: ReactNode
  action?: ReactNode
  /** Small picture at the top end. */
  media?: ReactNode
  /** Said in place of the time while none is chosen. */
  waiting?: string
  currency?: string
  locale?: string
}

/** One booked time before or after it is confirmed. The time is the largest thing on it. */
export function BookingSummary({
  what,
  start,
  minutes,
  timeZone,
  where,
  prices,
  change,
  action,
  media,
  waiting = 'Choose a time',
  currency,
  locale = 'en-IN',
  className,
  ...props
}: BookingSummaryProps) {
  const from = start ? new Date(start) : null
  const to = from && new Date(from.getTime() + minutes * 60_000)
  const time = (d: Date) =>
    new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit' }).format(d)
  const total = addUp(
    prices.map((p) => p.amount),
    currency,
  )

  return (
    <section
      data-slot="booking-summary"
      aria-label={`Your booking: ${what}`}
      className={cn('panel w-full max-w-md overflow-hidden', className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0" aria-live="polite">
          {from && to ? (
            <>
              <p className="font-medium">
                {new Intl.DateTimeFormat(locale, {
                  timeZone,
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                }).format(from)}
              </p>
              <p className="type-display text-4xl tabular-nums">
                <time dateTime={from.toISOString()}>{time(from)}</time>
              </p>
              <p className="text-muted-foreground tabular-nums">until {time(to)}</p>
            </>
          ) : (
            <p className="type-display text-3xl text-muted-foreground">{waiting}</p>
          )}
        </div>
        {media && (
          <div className="image-edge relative size-20 shrink-0 overflow-hidden rounded-lg [&>*]:absolute [&>*]:inset-0">
            {media}
          </div>
        )}
      </div>
      <div className="grid gap-1 border-t border-dashed px-5 py-4 text-sm sm:px-6">
        <p className="font-semibold">{what}</p>
        <div className="text-muted-foreground">{where}</div>
      </div>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 border-t px-5 py-4 text-sm tabular-nums sm:px-6">
        {prices.length > 1 &&
          prices.map((p) => (
            <div key={p.label} className="col-span-2 grid grid-cols-subgrid">
              <dt className="text-muted-foreground">{p.label}</dt>
              <dd className="text-right">{money(p.amount, currency, locale)}</dd>
            </div>
          ))}
        <dt className="font-semibold text-base">Total</dt>
        <dd className="text-right font-semibold text-base">{money(total, currency, locale)}</dd>
      </dl>
      <div className="grid gap-3 px-5 pb-5 sm:px-6 sm:pb-6">
        {action && <div className="grid *:w-full">{action}</div>}
        <p className="text-muted-foreground text-sm">{change}</p>
      </div>
    </section>
  )
}
