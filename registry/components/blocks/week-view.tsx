'use client'

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface WeekEvent {
  id: string
  title: string
  start: Date
  end: Date
  /** A room, a person or anything else short. */
  detail?: string
  /** `mine` for the person's own, `busy` for what others hold. */
  tone?: 'mine' | 'neutral' | 'busy'
}

export interface WeekViewProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Any day of the week on show. */
  week: Date
  onWeekChange: (week: Date) => void
  /** Events within one day. One that goes past midnight is cut there. */
  events: WeekEvent[]
  onOpen?: (event: WeekEvent) => void
  /** First and last full hour on show. Grows by itself when an event lies outside. */
  hours?: [from: number, to: number]
  /** The present, for the line. Left out, it is the clock of the device. */
  now?: Date
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
}

const HOUR = 3.25
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const same = (a: Date, b?: Date) => a.toDateString() === b?.toDateString()
const hour = (d: Date) => d.getHours() + d.getMinutes() / 60
/** Midnight at the end of a day is 24, not 0. */
const endHour = (e: WeekEvent) => (same(e.start, e.end) ? hour(e.end) : 24)
const TONE = {
  mine: 'bg-active text-active-foreground',
  neutral: 'bg-brand-soft text-brand-text hover:bg-brand-soft-hover',
  busy: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
}

/** Puts events that overlap next to each other: which lane, out of how many. */
function lanes(events: WeekEvent[]) {
  const out: { event: WeekEvent; lane: number; of: number }[] = []
  let group: typeof out = []
  let until = 0
  const close = () => {
    const of = Math.max(0, ...group.map((g) => g.lane)) + 1
    for (const g of group) out.push({ ...g, of })
    group = []
  }
  for (const event of [...events].sort((a, b) => +a.start - +b.start || +b.end - +a.end)) {
    if (group.length && +event.start >= until) close()
    const taken = new Set(group.filter((g) => +g.event.end > +event.start).map((g) => g.lane))
    let lane = 0
    while (taken.has(lane)) lane++
    group.push({ event, lane, of: 1 })
    until = Math.max(group.length === 1 ? 0 : until, +event.end)
  }
  close()
  return out
}

/** Seven days side by side with a line for now. On a phone the same week is a list by day. */
export function WeekView({
  week,
  onWeekChange,
  events,
  onOpen,
  hours = [8, 20],
  now: given,
  weekStartsOn = 1,
  locale = 'en-IN',
  className,
  ...props
}: WeekViewProps) {
  // Empty until it runs in the browser: the server does not know what time it is there.
  const [clock, setClock] = useState<Date>()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (given) return
    setClock(new Date())
    const timer = setInterval(() => setClock(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [given])
  const now = given ?? clock

  const first = addDays(week, -((week.getDay() - weekStartsOn + 7) % 7))
  const days = Array.from({ length: 7 }, (_, i) => addDays(first, i))
  const byDay = days.map((d) => lanes(events.filter((e) => same(e.start, d))))
  const all = byDay.flat().map((l) => l.event)
  const from = Math.min(hours[0], ...all.map((e) => e.start.getHours()))
  const to = Math.max(hours[1], ...all.map((e) => Math.ceil(endHour(e))))
  const start = all[0]?.id
  const [stop, setStop] = useState<string>()
  // The one event that Tab reaches. Arrow keys go on from there.
  const tabStop = all.some((e) => e.id === stop) ? stop : start

  const time = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' })
  const range = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' })
  const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const when = (e: WeekEvent) => `${time.format(e.start)} to ${time.format(e.end)}`

  const onKeyDown = (event: KeyboardEvent) => {
    const day = byDay.findIndex((list) => list.some((l) => l.event.id === tabStop))
    const list = byDay[day] ?? []
    const index = list.findIndex((l) => l.event.id === tabStop)
    const here = list[index]?.event
    if (!here) return
    let next: WeekEvent | undefined
    if (event.key === 'ArrowDown') next = list[index + 1]?.event
    else if (event.key === 'ArrowUp') next = list[index - 1]?.event
    else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const step = event.key === 'ArrowRight' ? 1 : -1
      for (let d = day + step; d >= 0 && d < 7 && !next; d += step) {
        // The one closest in time, so moving sideways stays at the same height.
        next = [...(byDay[d] ?? [])].sort(
          (a, b) =>
            Math.abs(hour(a.event.start) - hour(here.start)) -
            Math.abs(hour(b.event.start) - hour(here.start)),
        )[0]?.event
      }
    } else return
    event.preventDefault()
    if (!next) return
    setStop(next.id)
    box.current?.querySelector<HTMLElement>(`[data-event="${CSS.escape(next.id)}"]`)?.focus()
  }

  return (
    <section data-slot="week-view" aria-label="Week" className={cn('w-full', className)} {...props}>
      <div className="mb-4 flex items-center gap-2">
        <h2 aria-live="polite" className="mr-auto font-semibold text-lg">
          {range.formatRange(first, addDays(first, 6))}
        </h2>
        <Button variant="outline" size="sm" onClick={() => onWeekChange(now ?? new Date())}>
          This week
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous week"
          onClick={() => onWeekChange(addDays(week, -7))}
        >
          <CaretLeftIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next week"
          onClick={() => onWeekChange(addDays(week, 7))}
        >
          <CaretRightIcon />
        </Button>
      </div>

      <div className="max-md:hidden">
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b pb-2 text-sm">
          <span />
          {days.map((d) => (
            <div key={+d} className="flex items-baseline gap-1.5 px-1.5">
              <span className="text-muted-foreground">{short.format(d)}</span>
              <span className={cn('font-semibold tabular-nums', same(d, now) && 'text-brand-text')}>
                {d.getDate()}
                {same(d, now) && <span className="sr-only">, today</span>}
              </span>
            </div>
          ))}
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: only listens to the arrow keys of the events inside */}
        <div
          ref={box}
          onKeyDown={onKeyDown}
          className="relative grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]"
          style={{ height: `${(to - from) * HOUR}rem` }}
        >
          <div aria-hidden className="absolute inset-0">
            {Array.from({ length: to - from }, (_, i) => (
              <div
                key={from + i}
                className={cn('relative ml-14', i > 0 && 'border-t')}
                style={{ height: `${HOUR}rem` }}
              >
                <span className="absolute top-0 right-full -translate-y-1/2 whitespace-nowrap pr-2 text-muted-foreground text-xs tabular-nums">
                  {new Intl.DateTimeFormat(locale, { hour: 'numeric' }).format(
                    new Date(2026, 0, 1, from + i),
                  )}
                </span>
              </div>
            ))}
          </div>
          <span />
          {days.map((d, i) => (
            <ul
              key={+d}
              aria-label={full.format(d)}
              className={cn('relative border-l', same(d, now) && 'bg-brand-soft/30')}
            >
              {byDay[i]?.map(({ event, lane, of }) => {
                const top = hour(event.start)
                const bottom = endHour(event)
                const brief = bottom - top < 0.9
                return (
                  <li
                    key={event.id}
                    className="absolute p-px"
                    style={{
                      top: `${(top - from) * HOUR}rem`,
                      height: `${(bottom - top) * HOUR}rem`,
                      left: `${(lane / of) * 100}%`,
                      width: `${100 / of}%`,
                    }}
                  >
                    {/* design-ok: an event is as tall as it lasts */}
                    <button
                      type="button"
                      data-event={event.id}
                      tabIndex={event.id === tabStop ? 0 : -1}
                      onFocus={() => setStop(event.id)}
                      onClick={() => onOpen?.(event)}
                      className={cn(
                        'flex size-full cursor-pointer flex-col overflow-hidden rounded-sm px-2 text-left text-xs transition-colors duration-quick',
                        brief ? 'justify-center' : 'py-1.5',
                        TONE[event.tone ?? 'neutral'],
                      )}
                    >
                      <span className={cn('font-semibold', brief ? 'truncate' : 'line-clamp-2')}>
                        {event.title}
                      </span>
                      <span className={cn('tabular-nums', brief && 'sr-only')}>
                        <span aria-hidden>{time.format(event.start)}</span>
                        <span className="sr-only">{when(event)}</span>
                      </span>
                      {event.detail && (
                        <span className={cn('truncate', brief && 'sr-only')}>{event.detail}</span>
                      )}
                    </button>
                  </li>
                )
              })}
              {now && same(d, now) && hour(now) >= from && hour(now) <= to && (
                <li
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-destructive before:absolute before:top-1/2 before:left-0 before:size-2 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-destructive"
                  style={{ top: `${(hour(now) - from) * HOUR}rem` }}
                />
              )}
            </ul>
          ))}
        </div>
      </div>

      <ul className="divide-y border-y md:hidden">
        {days.map((d, i) => (
          <li key={+d} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 py-3">
            <h3 className={cn('pt-1.5 text-sm', same(d, now) && 'text-brand-text')}>
              <span className="sr-only">{full.format(d)}</span>
              <span aria-hidden className="block font-semibold text-xl tabular-nums">
                {d.getDate()}
              </span>
              <span aria-hidden>{same(d, now) ? 'Today' : short.format(d)}</span>
            </h3>
            {byDay[i]?.length ? (
              <ul className="grid gap-1.5">
                {byDay[i].map(({ event }) => (
                  <li key={event.id}>
                    {/* design-ok: an event is as tall as it lasts */}
                    <button
                      type="button"
                      onClick={() => onOpen?.(event)}
                      className={cn(
                        'grid min-h-11 w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm',
                        TONE[event.tone ?? 'neutral'],
                      )}
                    >
                      <span className="font-semibold">{event.title}</span>
                      <span className="tabular-nums">
                        {when(event)}
                        {event.detail && `, ${event.detail}`}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="self-center text-muted-foreground text-sm">Nothing planned</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
