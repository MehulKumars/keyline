'use client'

import { Input } from '@base-ui/react/input'
import { Popover } from '@base-ui/react/popover'
import { CalendarBlankIcon } from '@phosphor-icons/react'
import { type ComponentProps, useId, useRef, useState } from 'react'
import { Calendar, type CalendarProps } from '@/components/ui/calendar'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/**
 * Reads what a person typed: "12 Mar 2027", "12/03/2027" (in the locale's order)
 * or "2027-03-12". Returns null for anything that is not a real date.
 */
export function parseDate(text: string, locale = 'en-IN'): Date | null {
  const words = text
    .trim()
    .toLowerCase()
    .split(/[\s,./-]+/)
    .filter(Boolean)
  if (words.length !== 3) return null
  const order = /^\d{4}$/.test(words[0] as string)
    ? ['year', 'month', 'day']
    : new Intl.DateTimeFormat(locale)
        .formatToParts(new Date(2000, 10, 22))
        .map((p) => p.type)
        .filter((t) => t === 'day' || t === 'month' || t === 'year')
  const named = words.findIndex((w) => /^\p{L}{3,}$/u.test(w))
  const got: Record<string, number> = {}
  if (named >= 0) {
    const months = new Intl.DateTimeFormat(locale, { month: 'long' })
    const word = words[named] as string
    const month = Array.from({ length: 12 }, (_, m) =>
      months.format(new Date(2000, m, 1)).toLowerCase(),
    ).findIndex((name) => name.startsWith(word.slice(0, 3)))
    if (month < 0) return null
    const rest = words.filter((_, i) => i !== named).map(Number)
    got.month = month + 1
    got.day = rest[0] as number
    got.year = rest[1] as number
  } else {
    order.forEach((part, i) => {
      got[part] = Number(words[i])
    })
  }
  let { year = Number.NaN } = got
  if (year < 100) year += 2000
  const date = new Date(year, (got.month as number) - 1, got.day as number)
  return date.getMonth() === (got.month as number) - 1 && date.getDate() === got.day && year > 999
    ? date
    : null
}

export type DatePickerProps = Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> & {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  isDateDisabled?: (date: Date) => boolean
  weekStartsOn?: Extract<CalendarProps, { mode?: 'single' }>['weekStartsOn']
  locale?: string
}

/** A date you can type, or pick from a calendar. */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  isDateDisabled,
  weekStartsOn,
  locale = 'en-IN',
  className,
  disabled,
  onBlur,
  onKeyDown,
  ...props
}: DatePickerProps) {
  const format = (d: Date | null) =>
    d ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(d) : ''
  const [own, setOwn] = useState(defaultValue)
  const date = value === undefined ? own : value
  const [draft, setDraft] = useState<string | null>(null)
  const [problem, setProblem] = useState('')
  const [open, setOpen] = useState(false)
  const problemId = useId()
  const box = useRef<HTMLDivElement>(null)

  const set = (next: Date | null) => {
    setOwn(next)
    setDraft(null)
    setProblem('')
    onValueChange?.(next)
  }
  const commit = () => {
    if (draft === null) return
    if (!draft.trim()) return set(null)
    const next = parseDate(draft, locale)
    if (!next) setProblem(`Type a date like ${format(new Date(2027, 2, 12))}.`)
    else if (isDateDisabled?.(next)) setProblem('That day cannot be picked. Choose another.')
    else set(next)
  }

  return (
    <div
      data-slot="date-picker"
      className={cn('grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5', className)}
    >
      <div
        ref={box}
        className={cn(
          controlClass,
          'flex h-control-md items-center pr-[0.1875rem]',
          'has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:-outline-offset-1',
          'has-[input[data-invalid]]:border-destructive has-[input[aria-invalid=true]]:border-destructive has-[input:disabled]:bg-muted has-[input:disabled]:opacity-55',
        )}
      >
        <Input
          {...(props as object)}
          disabled={disabled}
          autoComplete="off"
          placeholder={props.placeholder ?? format(new Date(2027, 2, 12))}
          value={draft ?? format(date)}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? problemId : undefined}
          onChange={(e) => {
            setDraft(e.currentTarget.value)
            setProblem('')
          }}
          onBlur={(e) => {
            commit()
            onBlur?.(e)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'ArrowDown' && e.altKey) setOpen(true)
            onKeyDown?.(e)
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 tabular-nums outline-none placeholder:text-muted-foreground focus-visible:outline-none"
        />
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger
            disabled={disabled}
            aria-label="Open calendar"
            className="hit-area grid aspect-square h-[calc(100%-0.375rem)] shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground data-popup-open:bg-accent"
          >
            <CalendarBlankIcon className="size-4" />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner anchor={box} className="z-50" sideOffset={6} align="start">
              <Popover.Popup
                aria-label="Choose a date"
                initialFocus={false}
                className="origin-(--transform-origin) rounded-lg bg-popover p-3 text-popover-foreground shadow-md outline-none transition-[opacity,scale] duration-base ease-out data-ending-style:scale-[0.97] data-starting-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-press motion-reduce:scale-100!"
              >
                <Calendar
                  autoFocus
                  locale={locale}
                  weekStartsOn={weekStartsOn}
                  isDateDisabled={isDateDisabled}
                  value={date}
                  onValueChange={(next) => {
                    set(next)
                    setOpen(false)
                  }}
                />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </div>
      {problem && (
        <p id={problemId} role="alert" className="text-destructive-text text-xs">
          {problem}
        </p>
      )}
    </div>
  )
}
