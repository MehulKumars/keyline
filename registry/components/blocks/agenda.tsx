'use client'

import { MapPinIcon } from '@phosphor-icons/react'
import { Fragment, type ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useInBrowser, useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface AgendaEvent {
  id: string
  title: string
  start: Date
  end: Date
  /** Has no hours, such as a holiday or a deadline. */
  allDay?: boolean
  place?: string
  detail?: ReactNode
  /** One button for the event that is on now or comes next: Join, Directions, Check in. */
  action?: ReactNode
}

export type AgendaRow =
  | { kind: 'event'; when: 'past' | 'now' | 'next'; event: AgendaEvent }
  | { kind: 'gap'; when: 'past' | 'now' | 'next'; start: Date; end: Date }

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const whenOf = (start: Date, end: Date, now: Date) => (end <= now ? 'past' : start <= now ? 'now' : 'next')

/** The hours of one day in order, with the free time between them. Gaps shorter than `least` minutes are left out. */
export function agendaOf(events: AgendaEvent[], now: Date, least = 30): AgendaRow[] {
  const rows: AgendaRow[] = []
  let free: Date | undefined
  for (const event of events
    .filter((e) => !e.allDay)
    .sort((a, b) => +a.start - +b.start || +a.end - +b.end)) {
    if (free && +event.start - +free >= least * 60_000)
      rows.push({ kind: 'gap', when: whenOf(free, event.start, now), start: free, end: event.start })
    rows.push({ kind: 'event', when: whenOf(event.start, event.end, now), event })
    if (!free || event.end > free) free = event.end
  }
  return rows
}

/** 95 minutes as "1 h 35 min". */
export function spell(from: Date, to: Date) {
  const minutes = Math.max(1, Math.round((+to - +from) / 60_000))
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ')
}

export interface AgendaProps {
  events: AgendaEvent[]
  /** The present. Left out, it is the clock of the device. */
  now?: Date
  onOpen?: (event: AgendaEvent) => void
  /** How many days with something in them to show after today. */
  ahead?: number
  locale?: string
  /** Shown when today has nothing. */
  empty?: ReactNode
  loading?: boolean
  className?: string
}

/** Today from top to bottom with a line for now, then the next days in short. */
export function Agenda({
  events,
  now: given,
  onOpen,
  ahead = 2,
  locale = 'en-GB',
  empty = 'Nothing planned for today.',
  loading: waiting,
  className,
}: AgendaProps) {
  const here = useInBrowser()
  const moment = useNow(given)
  // What is on today depends on the reader's clock and zone, so a server can only say that it is coming.
  const loading = waiting || !here
  const now = moment ?? new Date(0)

  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
  const date = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

  const today = events.filter((e) => sameDay(e.start, now) || (e.start < now && e.end > now))
  const rows = agendaOf(today, now)
  const allDay = today.filter((e) => e.allDay)
  const live = rows.some((r) => r.kind === 'event' && r.when === 'now')
  const nextAt = rows.findIndex((r) => r.when === 'next')
  const next = rows.find((r) => r.kind === 'event' && r.when === 'next')
  const later = events
    .filter((e) => e.start > now && !sameDay(e.start, now))
    .sort((a, b) => +(b.allDay ?? 0) - +(a.allDay ?? 0) || +a.start - +b.start)
  const days = [...new Set(later.map((e) => +startOfDay(e.start)))]
    .sort((a, b) => a - b)
    .slice(0, ahead)
    .map((day) => later.filter((e) => +startOfDay(e.start) === day))
  const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const dayName = (d: Date) => {
    const away = Math.round((midnight(d) - midnight(now)) / 86_400_000)
    const word = relative.format(away, 'day')
    return away < 2 ? word.charAt(0).toUpperCase() + word.slice(1) : date.format(d)
  }

  const title = (event: AgendaEvent, quiet?: boolean) =>
    onOpen ? (
      // design-ok: the title of an event is what opens it
      <button
        type="button"
        onClick={() => onOpen(event)}
        className={cn(
          'hit-area cursor-pointer rounded-xs text-left underline decoration-transparent underline-offset-4 transition-colors duration-quick hover:decoration-current',
          !quiet && 'font-semibold',
        )}
      >
        {event.title}
      </button>
    ) : (
      <span className={cn(!quiet && 'font-semibold')}>{event.title}</span>
    )

  const nowLine = (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 py-1">
      <time dateTime={now.toISOString()} className="font-semibold text-destructive-text text-sm tabular-nums">
        <span className="sr-only">Now, </span>
        {time.format(now)}
      </time>
      <span aria-hidden className="h-0.5 rounded-full bg-destructive" />
    </li>
  )

  return (
    <section
      data-slot="agenda"
      aria-label="Agenda"
      aria-busy={loading || undefined}
      className={cn('@container w-full', className)}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 border-b pb-3">
        <h2 className="font-semibold text-xl">Today</h2>
        <p className="text-muted-foreground text-sm">{here && date.format(now)}</p>
      </header>

      {loading ? (
        <div className="grid gap-5 py-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4">
              <Skeleton shape="text" className="mt-1 w-10" />
              <Skeleton shape="text" lines={2} className="max-w-64" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {allDay.length > 0 && (
            <ul aria-label="All day" className="grid gap-1.5 border-b py-3 text-sm">
              {allDay.map((e) => (
                <li key={e.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4">
                  <span className="text-muted-foreground">All day</span>
                  <span>
                    {title(e)}
                    {e.detail && <span className="text-muted-foreground"> {e.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {rows.length === 0 && allDay.length === 0 && (
            <p className="py-8 text-muted-foreground text-sm">{empty}</p>
          )}
          <ol className="py-3">
            {rows.map((row, i) => (
              <Fragment key={row.kind === 'event' ? row.event.id : +row.start}>
                {i === nextAt && !live && rows[i - 1]?.when !== 'now' && nowLine}
                {row.kind === 'gap' ? (
                  <>
                    {row.when === 'next' && (
                      <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 py-1.5 text-muted-foreground text-sm">
                        <span aria-hidden />
                        {`${spell(row.start, row.end)} free`}
                      </li>
                    )}
                    {row.when === 'now' && nowLine}
                  </>
                ) : (
                  <li
                    aria-current={row.when === 'now' ? 'time' : undefined}
                    className={cn(
                      'grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 py-2.5 text-sm',
                      row.when === 'past' && 'text-muted-foreground',
                      row.when === 'now' && 'my-1.5 rounded-lg sm:-mx-3 bg-brand-soft px-3 py-3.5',
                    )}
                  >
                    <time dateTime={row.event.start.toISOString()} className="tabular-nums">
                      {time.format(row.event.start)}
                      <span className="block text-muted-foreground">
                        <span className="sr-only">to </span>
                        {time.format(row.event.end)}
                      </span>
                    </time>
                    <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-3">
                      <div className="grid min-w-0 flex-1 basis-48 justify-items-start gap-0.5">
                        {title(row.event, row.when === 'past')}
                        {row.event.place && row.when !== 'past' && (
                          <span className="flex items-start gap-1 text-muted-foreground">
                            <MapPinIcon aria-label="At" className="mt-0.5 size-4 shrink-0" />
                            {row.event.place}
                          </span>
                        )}
                        {row.event.detail && row.when !== 'past' && (
                          <span className="text-muted-foreground">{row.event.detail}</span>
                        )}
                        {row.when === 'now' && (
                          <span className="pt-1 font-medium text-brand-text tabular-nums">
                            On now, {spell(now, row.event.end)} left
                          </span>
                        )}
                        {row === next && (
                          <span className="font-medium tabular-nums">In {spell(now, row.event.start)}</span>
                        )}
                      </div>
                      {(row.when === 'now' || (row === next && !live)) && row.event.action}
                    </div>
                  </li>
                )}
              </Fragment>
            ))}
            {rows.length > 0 && nextAt < 0 && !live && (
              <>
                {nowLine}
                <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 py-1.5 text-muted-foreground text-sm">
                  <span aria-hidden /> Done for today
                </li>
              </>
            )}
          </ol>

          {days.map((list) => {
            const day = list[0]?.start as Date
            return (
              <section key={+day} aria-label={date.format(day)} className="border-t py-4 text-sm">
                <h3 className="pb-2 font-semibold">{dayName(day)}</h3>
                <ul className="grid gap-2">
                  {list.map((e) => (
                    <li key={e.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4">
                      <span className="text-muted-foreground tabular-nums">
                        {e.allDay ? 'All day' : time.format(e.start)}
                      </span>
                      <span className="min-w-0">
                        {title(e, true)}
                        {e.place && <span className="block text-muted-foreground">{e.place}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </>
      )}
    </section>
  )
}
