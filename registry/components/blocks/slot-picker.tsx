'use client'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { type ComponentProps, useEffect, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { money } from '@/lib/money'

export interface Slot {
  /** Exact moment with its offset or Z: "2026-12-30T10:00:00+05:30". */
  start: string
  /** Only free ones belong in the list. Say what is special about this one: "Last enlarger". */
  note?: string
  price?: number
}

export interface SlotPickerProps extends Omit<ComponentProps<'section'>, 'title' | 'onChange'> {
  title?: string
  /** Free slots only, in any order. */
  slots: Slot[]
  value?: string | null
  onValueChange: (start: string | null) => void
  /** Where the thing takes place, as an IANA name: "Asia/Kolkata". */
  timeZone: string
  /** The place in words, for the time zone line: "Pune". */
  place: string
  /** How long one slot is: "2 hours each". */
  length?: string
  /** The free times are still on their way. */
  loading?: boolean
  currency?: string
  locale?: string
}

const dayKey = (moment: Date, timeZone?: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    moment,
  )
/** A calendar day as a local date, which is what Calendar works with. */
const asDate = (key: string) => {
  const [y = 0, m = 1, d = 1] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const hourIn = (moment: Date, timeZone: string) =>
  Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(moment))
const PARTS = [
  { label: 'Morning', until: 12 },
  { label: 'Afternoon', until: 17 },
  { label: 'Evening', until: 24 },
]

/** A day, then a time from what is still free. Always says whose clock the times are on. */
export function SlotPicker({
  title,
  slots,
  value,
  onValueChange,
  timeZone,
  place,
  length,
  loading,
  currency,
  locale = 'en-IN',
  className,
  ...props
}: SlotPickerProps) {
  const id = useId()
  const byDay = new Map<string, Slot[]>()
  for (const slot of [...slots].sort((a, b) => Date.parse(a.start) - Date.parse(b.start))) {
    const key = dayKey(new Date(slot.start), timeZone)
    byDay.set(key, [...(byDay.get(key) ?? []), slot])
  }
  const days = [...byDay.keys()]
  const [picked, setPicked] = useState(() => (value ? dayKey(new Date(value), timeZone) : days[0]))
  // The chosen day can fill up while someone is looking.
  const day = picked && byDay.has(picked) ? picked : days[0]
  const [month, setMonth] = useState<Date>()
  const free = (day && byDay.get(day)) || []
  const nextDay = days.find((d) => day && d > day)

  // Known only in the browser, so the server and the first paint leave it out.
  const [here, setHere] = useState<string>()
  useEffect(() => setHere(Intl.DateTimeFormat().resolvedOptions().timeZone), [])
  const time = (start: string, zone = timeZone) =>
    new Intl.DateTimeFormat(locale, { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(
      new Date(start),
    )
  const dayName = (key: string) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(asDate(key))
  const sample = free[0]?.start ?? slots[0]?.start
  const offset =
    sample &&
    new Intl.DateTimeFormat('en-GB', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(new Date(sample))
      .find((p) => p.type === 'timeZoneName')?.value
  const elsewhere = here && sample && time(sample, here) !== time(sample)

  return (
    <section
      data-slot="slot-picker"
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-label={title ? undefined : 'Day and time'}
      className={cn('@container w-full', className)}
      {...props}
    >
      {title && (
        <h2 id={`${id}-title`} className="type-display mb-5 text-3xl">
          {title}
        </h2>
      )}
      <div className="grid items-start gap-x-10 gap-y-6 @xl:grid-cols-[auto_minmax(0,1fr)]">
        <Calendar
          locale={locale}
          value={day ? asDate(day) : null}
          month={month ?? (day ? asDate(day) : new Date())}
          onMonthChange={setMonth}
          onValueChange={(date) => {
            if (!date) return
            setPicked(dayKey(date))
            onValueChange(null)
          }}
          isDateDisabled={(date) => !byDay.has(dayKey(date))}
          className="mx-auto"
        />
        <div className="grid min-w-0 gap-5 @xl:border-l @xl:pl-10">
          <div>
            <h3 className="font-semibold text-lg">
              {day ? dayName(day) : loading ? 'Looking for free times' : 'Nothing free'}
            </h3>
            <p className="text-muted-foreground text-sm">
              Times in {place}
              {offset && ` (${offset})`}
              {length && `, ${length}`}
            </p>
          </div>
          {loading && !free.length ? (
            <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-11 rounded-md" />
              ))}
            </div>
          ) : free.length === 0 ? (
            <p className="text-sm">
              Everything is taken for now. Try again tomorrow, cancelled times come back here.
            </p>
          ) : (
            <RadioGroup
              value={value ?? ''}
              onValueChange={(next) => onValueChange(String(next))}
              aria-label={day ? `Free times on ${dayName(day)}` : 'Free times'}
              className="grid gap-4"
            >
              {PARTS.map((part, i) => {
                const from = PARTS[i - 1]?.until ?? 0
                const times = free.filter((s) => {
                  const hour = hourIn(new Date(s.start), timeZone)
                  return hour >= from && hour < part.until
                })
                if (!times.length) return null
                return (
                  <div key={part.label} className="grid gap-2">
                    <p className="text-muted-foreground text-sm">{part.label}</p>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
                      {times.map((s) => (
                        <Radio.Root
                          key={s.start}
                          value={s.start}
                          className="pressable grid min-h-11 cursor-pointer select-none content-center rounded-md border border-border-strong bg-background px-3 py-1.5 text-left hover:bg-muted data-checked:border-active data-checked:bg-active data-checked:text-active-foreground"
                        >
                          <span className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="font-medium tabular-nums">{time(s.start)}</span>
                            {s.price !== undefined && (
                              <span className="text-xs tabular-nums">{money(s.price, currency, locale)}</span>
                            )}
                          </span>
                          {elsewhere && <span className="text-xs">{time(s.start, here)} for you</span>}
                          {s.note && <span className="text-xs">{s.note}</span>}
                        </Radio.Root>
                      ))}
                    </div>
                  </div>
                )
              })}
            </RadioGroup>
          )}
          {elsewhere && (
            <p className="text-muted-foreground text-sm">
              Your device is on another clock, so your own time is written under each one.
            </p>
          )}
          {nextDay && free.length > 0 && free.length < 3 && (
            <Button
              variant="link"
              className="w-fit"
              onClick={() => {
                setPicked(nextDay)
                setMonth(asDate(nextDay))
                onValueChange(null)
              }}
            >
              More times on {dayName(nextDay)}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
