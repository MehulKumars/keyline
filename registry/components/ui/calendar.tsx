'use client'

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface DateRange {
  from: Date
  to: Date | null
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

const day = (y: number, m: number, d: number) => new Date(y, m, d)
const startOf = (d: Date) => day(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => day(d.getFullYear(), d.getMonth(), d.getDate() + n)
/** Keeps to the end of a shorter month: 31 January plus one month is the end of February. */
export function addMonths(d: Date, n: number) {
  const last = day(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return day(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last))
}
const same = (a: Date, b: Date) => startOf(a).getTime() === startOf(b).getTime()
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

interface Shared {
  /** The month on show. */
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: Weekday
  /** Days that cannot be picked. They can still be reached with the arrow keys. */
  isDateDisabled?: (date: Date) => boolean
  locale?: string
  /** Moves focus to the chosen day when the calendar appears. */
  autoFocus?: boolean
  className?: string
}

export type CalendarProps =
  | (Shared & {
      mode?: 'single'
      value?: Date | null
      defaultValue?: Date | null
      onValueChange?: (value: Date | null) => void
    })
  | (Shared & {
      mode: 'range'
      value?: DateRange | null
      defaultValue?: DateRange | null
      onValueChange?: (value: DateRange | null) => void
    })

/** A month of days. Picks one date or a range, by pointer or keyboard. */
export function Calendar(props: CalendarProps) {
  const { weekStartsOn = 1, isDateDisabled, locale = 'en-IN', autoFocus, className } = props
  const [own, setOwn] = useState<Date | DateRange | null>(props.defaultValue ?? null)
  const value = props.value === undefined ? own : props.value
  const range = props.mode === 'range' ? (value as DateRange | null) : null
  const single = props.mode === 'range' ? null : (value as Date | null)
  const anchor = range?.from ?? single

  const [cursor, setCursor] = useState(() =>
    startOf(anchor ?? props.month ?? props.defaultMonth ?? new Date()),
  )
  const [ownMonth, setOwnMonth] = useState(() => {
    const given = props.defaultMonth ?? anchor
    return given ? startOf(given) : null
  })
  // Without a month to begin with it is this one, and only the reader's browser knows which that is. A server
  // draws the same six weeks, but leaves the names out of sight.
  const now = useNow(undefined, 0)
  const unknown = !props.month && !ownMonth && !now
  const month = props.month ?? ownMonth ?? startOf(now ?? new Date(2001, 0, 1))
  const [hovered, setHovered] = useState<Date | null>(null)
  const grid = useRef<HTMLTableElement>(null)
  const wantsFocus = useRef(autoFocus ?? false)
  const titleId = useId()
  /* The one day that Tab reaches. It must be in the month on show. */
  const tabStop = sameMonth(cursor, month) ? cursor : day(month.getFullYear(), month.getMonth(), 1)

  useEffect(() => {
    if (!wantsFocus.current) return
    wantsFocus.current = false
    grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
  })

  const show = (next: Date) => {
    setOwnMonth(next)
    props.onMonthChange?.(next)
  }
  const go = (next: Date) => {
    wantsFocus.current = true
    setCursor(next)
    if (!sameMonth(next, month)) show(next)
  }

  const choose = (date: Date) => {
    if (isDateDisabled?.(date)) return
    setCursor(date)
    if (props.mode === 'range') {
      const next: DateRange =
        !range || range.to
          ? { from: date, to: null }
          : date < range.from
            ? { from: date, to: range.from }
            : { from: range.from, to: date }
      setOwn(next)
      props.onValueChange?.(next)
    } else {
      setOwn(date)
      props.onValueChange?.(date)
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const offset = (tabStop.getDay() - weekStartsOn + 7) % 7
    const months = event.shiftKey ? 12 : 1
    const right = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1
    const next = {
      ArrowLeft: () => addDays(tabStop, -right),
      ArrowRight: () => addDays(tabStop, right),
      ArrowUp: () => addDays(tabStop, -7),
      ArrowDown: () => addDays(tabStop, 7),
      Home: () => addDays(tabStop, -offset),
      End: () => addDays(tabStop, 6 - offset),
      PageUp: () => addMonths(tabStop, -months),
      PageDown: () => addMonths(tabStop, months),
    }[event.key]
    if (!next) return
    event.preventDefault()
    go(next())
  }

  const first = day(month.getFullYear(), month.getMonth(), 1)
  const lead = (first.getDay() - weekStartsOn + 7) % 7
  /* Always six weeks, so the height never changes between months. */
  const weeks = Array.from({ length: 6 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => addDays(first, w * 7 + d - lead)),
  )
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first)
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const narrow = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
  // In Arabic all short names start with the same two letters.
  const distinct = new Set(weeks[0]?.map((d) => short.format(d).slice(0, 2))).size === 7
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })

  const end = range?.to ?? (range ? hovered : null)
  const [lo, hi] = range && end ? (end < range.from ? [end, range.from] : [range.from, end]) : [null, null]

  return (
    <div data-slot="calendar" className={cn('w-fit text-sm', unknown && 'invisible', className)}>
      <div className="flex items-center justify-between gap-2 pb-2">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous month"
          onClick={() => show(addMonths(first, -1))}
        >
          <CaretLeftIcon />
        </Button>
        <div id={titleId} aria-live="polite" className="font-semibold">
          {title}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next month"
          onClick={() => show(addMonths(first, 1))}
        >
          <CaretRightIcon />
        </Button>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a date grid is the ARIA grid pattern */}
      <table ref={grid} role="grid" aria-labelledby={titleId} className="border-collapse">
        <thead>
          <tr>
            {weeks[0]?.map((d) => (
              <th
                key={d.getDay()}
                scope="col"
                abbr={long.format(d)}
                className="pb-1 font-normal text-muted-foreground text-xs"
              >
                {distinct ? short.format(d).slice(0, 2) : narrow.format(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody onKeyDown={onKeyDown} onPointerLeave={() => setHovered(null)}>
          {weeks.map((week) => (
            <tr key={week[0]?.getTime()}>
              {week.map((date) => {
                if (!sameMonth(date, month))
                  return <td key={date.getTime()} className="size-9 p-0 pointer-coarse:size-11" />
                const off = isDateDisabled?.(date) ?? false
                const isFrom = lo ? same(date, lo) : range ? same(date, range.from) : false
                const isTo = hi ? same(date, hi) : false
                const picked = single ? same(date, single) : isFrom || isTo
                const between = lo && hi ? date > lo && date < hi : false
                return (
                  // biome-ignore lint/a11y/useAriaPropsSupportedByRole: a td inside role="grid" is a gridcell
                  <td
                    key={date.getTime()}
                    aria-selected={picked || between}
                    className={cn(
                      'p-0 text-center',
                      between && 'bg-brand-soft first:rounded-l-md last:rounded-r-md',
                      between && date.getDate() === 1 && 'rounded-l-md',
                      between && !sameMonth(addDays(date, 1), month) && 'rounded-r-md',
                      lo && hi && !same(lo, hi) && isFrom && 'rounded-l-md bg-brand-soft',
                      lo && hi && !same(lo, hi) && isTo && 'rounded-r-md bg-brand-soft',
                    )}
                  >
                    <button
                      type="button"
                      tabIndex={same(date, tabStop) ? 0 : -1}
                      aria-label={full.format(date)}
                      aria-disabled={off || undefined}
                      aria-current={now && same(date, now) ? 'date' : undefined}
                      onClick={() => choose(date)}
                      onPointerEnter={() => setHovered(off ? null : date)}
                      className={cn(
                        'grid size-9 cursor-pointer place-items-center rounded-md tabular-nums pointer-coarse:size-11',
                        'hover:bg-accent aria-[current=date]:font-semibold aria-[current=date]:text-brand-text aria-[current=date]:underline aria-[current=date]:underline-offset-4',
                        between && 'hover:bg-brand-soft-hover',
                        picked &&
                          'bg-active text-active-foreground hover:bg-brand-hover aria-[current=date]:text-active-foreground',
                        off &&
                          'cursor-not-allowed text-muted-foreground line-through opacity-45 hover:bg-transparent',
                      )}
                    >
                      {date.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
