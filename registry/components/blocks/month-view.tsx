'use client'

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { useInBrowser, useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface MonthEvent {
  id: string
  title: string
  start: Date
  /** The last moment of the event. For whole days, any time on the last day. */
  end: Date
  /** Has no hours. Events over several days count as all day. */
  allDay?: boolean
  detail?: string
  /** `mine` for the person's own, `busy` for what others hold. */
  tone?: 'mine' | 'neutral' | 'busy'
}

export interface MonthBar {
  event: MonthEvent
  /** Columns of the week, 0 to 6. */
  from: number
  to: number
  lane: number
  /** It began in an earlier week, or goes on in the next. */
  before: boolean
  after: boolean
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const startOf = (d: Date) => addDays(d, 0)
const same = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const apart = (a: Date, b: Date) => Math.round((+startOf(b) - +startOf(a)) / 86_400_000)
const long = (e: MonthEvent) => !same(e.start, e.end)
const onDay = (e: MonthEvent, d: Date) => startOf(e.start) <= d && startOf(e.end) >= d

/** The weeks of a month. Long events come first and keep one lane through the week. */
export function monthWeeks(month: Date, events: MonthEvent[], weekStartsOn = 1) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7))
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const count = Math.ceil((apart(start, last) + 1) / 7)
  const sorted = [...events].sort(
    (a, b) => +long(b) - +long(a) || +startOf(a.start) - +startOf(b.start) || +a.start - +b.start,
  )
  return Array.from({ length: count }, (_, w) => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i))
    const taken: boolean[][] = []
    const bars: MonthBar[] = []
    for (const event of sorted) {
      const a = apart(days[0] as Date, event.start)
      const b = apart(days[0] as Date, event.end)
      if (b < 0 || a > 6) continue
      const from = Math.max(0, a)
      const to = Math.min(6, b)
      let lane = 0
      while (taken[lane]?.slice(from, to + 1).some(Boolean)) lane++
      taken[lane] ??= Array(7).fill(false)
      taken[lane]?.fill(true, from, to + 1)
      bars.push({ event, from, to, lane, before: a < 0, after: b > 6 })
    }
    return { days, bars }
  })
}

const TONE = {
  mine: 'bg-active text-active-foreground',
  neutral: 'bg-brand-soft text-brand-text hover:bg-brand-soft-hover',
  busy: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
}
const DOT = { mine: 'bg-active', neutral: 'bg-brand-line', busy: 'bg-border-strong' }

export interface MonthViewProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Any day of the month on show. */
  month: Date
  onMonthChange: (month: Date) => void
  events: MonthEvent[]
  onOpen?: (event: MonthEvent) => void
  /** How many lines a day has before the rest becomes "2 more". */
  lines?: number
  now?: Date
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
}

/** A month of events. Long ones run across the days, and a full day opens to show all of it. */
export function MonthView({
  month,
  onMonthChange,
  events: given,
  onOpen,
  lines = 3,
  now: moment,
  weekStartsOn = 1,
  locale = 'en-GB',
  className,
  ...props
}: MonthViewProps) {
  // The day and the hour of an event are the reader's, so a server draws the month without them.
  const here = useInBrowser()
  const events = here ? given : []
  const now = useNow(moment)
  const [chosen, setPicked] = useState<Date>()
  const picked = chosen ?? now
  const [open, setOpen] = useState<string>()
  const root = useRef<HTMLElement>(null)
  const wantsFocus = useRef(false)

  const inMonth = (d: Date) => d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()
  // The day that Tab reaches. Arrow keys go on from there.
  const stop = startOf(
    [picked, now].find((d) => d && inMonth(d)) ?? new Date(month.getFullYear(), month.getMonth(), 1),
  )
  const weeks = monthWeeks(month, events, weekStartsOn)

  useEffect(() => {
    if (!wantsFocus.current) return
    wantsFocus.current = false
    // Both layouts are in the page. Only the one on show can take focus.
    for (const el of root.current?.querySelectorAll<HTMLElement>('[data-stop]') ?? []) el.focus()
  })

  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
  const brief = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  const of = (d: Date) =>
    events
      .filter((e) => onDay(e, d))
      .sort((a, b) => +(long(b) || !!b.allDay) - +(long(a) || !!a.allDay) || +a.start - +b.start)
  const when = (e: MonthEvent) =>
    long(e)
      ? `${brief.format(e.start)} to ${brief.format(e.end)}`
      : e.allDay
        ? 'All day'
        : `${time.format(e.start)} to ${time.format(e.end)}`
  const spoken = (d: Date) => {
    const n = of(d).length
    return `${full.format(d)}, ${n === 0 ? 'nothing planned' : n === 1 ? '1 event' : `${n} events`}`
  }
  const turn = (by: number) => new Date(month.getFullYear(), month.getMonth() + by, 1)

  const onKeyDown = (event: KeyboardEvent) => {
    if (!(event.target as HTMLElement).hasAttribute('data-stop')) return
    const column = (stop.getDay() - weekStartsOn + 7) % 7
    const day = (by: number) => {
      const last = new Date(month.getFullYear(), month.getMonth() + by + 1, 0).getDate()
      return new Date(month.getFullYear(), month.getMonth() + by, Math.min(stop.getDate(), last))
    }
    const to: Record<string, Date> = {
      ArrowLeft: addDays(stop, -1),
      ArrowRight: addDays(stop, 1),
      ArrowUp: addDays(stop, -7),
      ArrowDown: addDays(stop, 7),
      Home: addDays(stop, -column),
      End: addDays(stop, 6 - column),
      PageUp: day(-1),
      PageDown: day(1),
    }
    const next = to[event.key]
    if (!next) return
    event.preventDefault()
    wantsFocus.current = true
    setPicked(next)
    if (!inMonth(next)) onMonthChange(next)
  }

  const list = (d: Date) => (
    <ul className="grid gap-1.5">
      {of(d).map((e) => (
        <li key={e.id}>
          {/* design-ok: an event, in the colour of whose it is */}
          <button
            type="button"
            onClick={() => {
              setOpen(undefined)
              onOpen?.(e)
            }}
            className={cn(
              'grid min-h-11 w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm',
              TONE[e.tone ?? 'neutral'],
            )}
          >
            <span className="wrap-break-word font-semibold">{e.title}</span>
            <span className="tabular-nums">
              {when(e)}
              {e.detail && `, ${e.detail}`}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )

  const number = (d: Date) => (
    <span
      className={cn(
        'grid h-6 min-w-6 place-items-center rounded-full px-1 text-sm tabular-nums',
        !inMonth(d) && 'text-muted-foreground',
        now && same(d, now) && 'bg-active font-semibold text-active-foreground',
      )}
    >
      {d.getDate()}
    </span>
  )
  const names = weeks[0]?.days.map((d) => (
    <span key={+d} className="px-1.5 pb-2 text-muted-foreground text-sm max-md:text-center">
      {weekday.format(d)}
    </span>
  ))

  return (
    <section
      ref={root}
      data-slot="month-view"
      aria-label="Month"
      className={cn('w-full', className)}
      {...props}
    >
      <div className="mb-4 flex items-center gap-2">
        <h2 aria-live="polite" className="mr-auto font-semibold text-lg">
          {title.format(month)}
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const today = now ?? new Date()
            setPicked(today)
            onMonthChange(today)
          }}
        >
          Today
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous month"
          onClick={() => onMonthChange(turn(-1))}
        >
          <CaretLeftIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => onMonthChange(turn(1))}>
          <CaretRightIcon />
        </Button>
      </div>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: only listens to the arrow keys of the days inside */}
      <div onKeyDown={onKeyDown} className="max-md:hidden">
        <div aria-hidden className="grid grid-cols-7">
          {names}
        </div>
        <div className="border-t border-l">
          {weeks.map(({ days, bars }) => (
            <div
              key={+(days[0] as Date)}
              className="grid grid-cols-7"
              style={{ gridTemplateRows: `2.125rem repeat(${lines}, 1.5rem) minmax(1.5rem, auto)` }}
            >
              {days.map((d, i) => {
                const here = bars.filter((b) => b.from <= i && b.to >= i)
                // One line stays for "2 more", so that nothing is hidden without a word.
                const hidden = here.filter((b) => b.lane >= lines).length
                const id = d.toDateString()
                return (
                  <Popover key={id} open={open === id} onOpenChange={(to) => setOpen(to ? id : undefined)}>
                    <PopoverTrigger
                      data-stop={same(d, stop) || undefined}
                      tabIndex={same(d, stop) ? 0 : -1}
                      aria-label={spoken(d)}
                      onClick={() => setPicked(d)}
                      className={cn(
                        'flex cursor-pointer flex-col items-start justify-between border-r border-b p-1 text-left -outline-offset-2 transition-colors duration-quick hover:bg-muted data-popup-open:bg-muted',
                        !inMonth(d) && 'bg-sunken',
                      )}
                      style={{ gridColumn: i + 1, gridRow: '1 / -1' }}
                    >
                      {number(d)}
                      {hidden > 0 && (
                        <span className="px-1.5 font-medium text-muted-foreground text-xs tabular-nums">
                          {hidden} more
                        </span>
                      )}
                    </PopoverTrigger>
                    <PopoverContent align="start" sideOffset={4}>
                      <PopoverTitle>{full.format(d)}</PopoverTitle>
                      {here.length ? list(d) : <p className="text-muted-foreground">Nothing planned.</p>}
                    </PopoverContent>
                  </Popover>
                )
              })}
              {bars
                .filter((b) => b.lane < lines)
                .map((b) => (
                  // design-ok: a bar that covers its days. The keyboard gets to it through the day.
                  <button
                    key={b.event.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => onOpen?.(b.event)}
                    className={cn(
                      'z-1 mb-0.5 flex min-w-0 cursor-pointer items-center gap-1.5 px-1.5 text-left text-xs transition-colors duration-quick',
                      long(b.event) || b.event.allDay
                        ? TONE[b.event.tone ?? 'neutral']
                        : 'text-foreground hover:bg-accent',
                      b.before ? 'mr-1 ml-0' : 'ml-1 rounded-l-sm',
                      b.after ? 'mr-px' : 'mr-1.5 rounded-r-sm',
                    )}
                    style={{ gridColumn: `${b.from + 1} / ${b.to + 2}`, gridRow: b.lane + 2 }}
                  >
                    {!long(b.event) && !b.event.allDay && (
                      <span
                        aria-hidden
                        className={cn('h-3.5 w-0.75 shrink-0 rounded-full', DOT[b.event.tone ?? 'neutral'])}
                      />
                    )}
                    <span className="truncate font-medium">{b.event.title}</span>
                    {!long(b.event) && !b.event.allDay && (
                      <span className="ml-auto shrink-0 text-muted-foreground tabular-nums max-lg:hidden">
                        {time.format(b.event.start)}
                      </span>
                    )}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: only listens to the arrow keys of the days inside */}
      <div onKeyDown={onKeyDown} className="md:hidden">
        <div aria-hidden className="grid grid-cols-7">
          {names}
        </div>
        <div className="grid grid-cols-7 border-y py-1">
          {weeks
            .flatMap((w) => w.days)
            .map((d) => (
              // design-ok: one day of the month, as wide as its column
              <button
                key={+d}
                type="button"
                data-stop={same(d, stop) || undefined}
                tabIndex={same(d, stop) ? 0 : -1}
                aria-label={spoken(d)}
                aria-pressed={same(d, stop)}
                onClick={() => {
                  setPicked(d)
                  if (!inMonth(d)) onMonthChange(d)
                }}
                className="flex h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-md aria-pressed:bg-secondary"
              >
                {number(d)}
                <span aria-hidden className="flex h-1.5 gap-0.5">
                  {of(d)
                    .slice(0, 3)
                    .map((e) => (
                      <span key={e.id} className={cn('size-1.5 rounded-full', DOT[e.tone ?? 'neutral'])} />
                    ))}
                </span>
              </button>
            ))}
        </div>
        <div aria-live="polite" className="grid gap-2 pt-4">
          <h3 className="font-semibold text-sm">{full.format(stop)}</h3>
          {of(stop).length ? list(stop) : <p className="text-muted-foreground text-sm">Nothing planned.</p>}
        </div>
      </div>
    </section>
  )
}
