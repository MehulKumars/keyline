'use client'

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export type RoadmapZoom = 'month' | 'quarter' | 'year'

export interface RoadmapMark {
  id: string
  name: string
  at: Date
  done?: boolean
}

export interface RoadmapRow {
  id: string
  name: string
  start: Date
  end: Date
  /** 0 to 1. Fills the bar from the left. */
  progress?: number
  marks?: RoadmapMark[]
  /** Any token colour, such as `var(--chart-2)`. Left out, the bar is ink. */
  color?: string
}

export interface RoadmapSection {
  id: string
  title?: string
  rows: RoadmapRow[]
}

export interface RoadmapProps {
  label: string
  sections: RoadmapSection[]
  zoom?: RoadmapZoom
  /** Called when a bar was moved or made longer. Without it the bars stand still. */
  onChange?: (id: string, dates: { start: Date; end: Date }) => void
  onOpen?: (row: RoadmapRow) => void
  /** What stands beside the name in the left column. */
  renderSide?: (row: RoadmapRow) => ReactNode
  /** Now. Handed in, so that a test or a server gets the same page. */
  today?: Date
  locale?: string
  /** The level of the section titles. `h2` when the roadmap is the page. */
  heading?: 'h2' | 'h3'
  className?: string
}

const DAY = 86_400_000
const WIDTH: Record<RoadmapZoom, number> = { month: 18, quarter: 7, year: 2.6 }

// Everything is counted in whole days at noon UTC, so a change to summer time never moves a bar.
const dayOf = (date: Date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY)
const dateOf = (day: number) => {
  const utc = new Date(day * DAY)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

interface Drag {
  id: string
  edge: 'start' | 'end' | 'both'
  from: number
  by: number
}

/**
 * Work over time: a row for each project, a bar from start to end. Drag a bar to move it and its ends
 * to change the length. With the keyboard: arrows move by a day, Shift by a week, Alt changes the end.
 */
export function Roadmap({
  label,
  sections,
  zoom = 'quarter',
  onChange,
  onOpen,
  renderSide,
  today: todayProp,
  locale,
  heading: Heading = 'h3',
  className,
}: RoadmapProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [said, setSaid] = useState('')
  const now = useNow(todayProp, 0)
  const today = now && dayOf(now)
  const px = WIDTH[zoom]

  const all = sections.flatMap((s) => s.rows)
  // Without a row there is only today to go by.
  const marks = today !== undefined ? [today] : all.length ? [] : [dayOf(new Date())]
  const first = Math.min(...marks, ...all.map((r) => dayOf(r.start)))
  const last = Math.max(...marks, ...all.map((r) => dayOf(r.end)))
  // Whole months, with some room on both sides to drag into.
  const from = (() => {
    const d = dateOf(first - 20)
    return dayOf(new Date(d.getFullYear(), d.getMonth(), 1))
  })()
  const to = (() => {
    const d = dateOf(last + (zoom === 'month' ? 30 : zoom === 'quarter' ? 75 : 150))
    return dayOf(new Date(d.getFullYear(), d.getMonth() + 1, 1))
  })()
  const width = (to - from) * px
  const x = (day: number) => (day - from) * px

  const months: { day: number; name: string; year?: string }[] = []
  for (let d = dateOf(from); dayOf(d) < to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1))
    months.push({
      day: dayOf(d),
      name: d.toLocaleDateString(locale, { month: zoom === 'year' ? 'narrow' : 'short' }),
      year: d.getMonth() === 0 || !months.length ? String(d.getFullYear()) : undefined,
    })
  const weeks: number[] = []
  if (zoom !== 'year')
    for (let day = from + ((8 - dateOf(from).getDay()) % 7); day < to; day += 7) weeks.push(day)

  const short = (day: number) => dateOf(day).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
  const spoken = (row: RoadmapRow, start = dayOf(row.start), end = dayOf(row.end)) =>
    `${row.name}, ${short(start)} to ${short(end)}`

  // Opens with today a third of the way in.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the scale changes, not on every drag
  useLayoutEffect(() => {
    const box = scroller.current
    if (box && today !== undefined) box.scrollLeft = Math.max(0, x(today) - box.clientWidth / 4)
  }, [zoom, today === undefined])

  /** The dates of a row with the current drag applied. An end never passes the other one. */
  const place = (row: RoadmapRow) => {
    let [start, end] = [dayOf(row.start), dayOf(row.end)]
    if (drag?.id === row.id) {
      if (drag.edge !== 'end') start += drag.by
      if (drag.edge !== 'start') end += drag.by
      if (drag.edge === 'start') start = Math.min(start, end)
      if (drag.edge === 'end') end = Math.max(start, end)
    }
    return { start, end }
  }
  const commit = (row: RoadmapRow, start: number, end: number) => {
    onChange?.(row.id, { start: dateOf(start), end: dateOf(end) })
    setSaid(spoken(row, start, end))
  }

  const down = (event: PointerEvent<HTMLElement>, row: RoadmapRow) => {
    if (!onChange || event.button !== 0) return
    const edge = ((event.target as HTMLElement).dataset.edge as Drag['edge']) ?? 'both'
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ id: row.id, edge, from: event.clientX, by: 0 })
  }
  const move = (event: PointerEvent) => {
    if (!drag) return
    const by = Math.round((event.clientX - drag.from) / px)
    if (by !== drag.by) setDrag({ ...drag, by })
  }
  const moved = useRef(false)
  const up = (row: RoadmapRow) => {
    if (!drag) return
    const { start, end } = place(row)
    moved.current = drag.by !== 0
    if (drag.by) commit(row, start, end)
    setDrag(null)
  }
  useEffect(() => {
    if (!drag) return
    const stop = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && setDrag(null)
    window.addEventListener('keydown', stop)
    return () => window.removeEventListener('keydown', stop)
  }, [drag])

  const keys = (event: KeyboardEvent, row: RoadmapRow) => {
    const way = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!way || !onChange) return
    event.preventDefault()
    const by = way * (event.shiftKey ? 7 : 1)
    const [start, end] = [dayOf(row.start), dayOf(row.end)]
    if (event.altKey) commit(row, start, Math.max(start, end + by))
    else commit(row, start + by, end + by)
  }

  return (
    <section
      ref={scroller}
      aria-label={label}
      data-slot="roadmap"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area has to be reachable by keyboard
      tabIndex={0}
      className={cn(
        'relative overflow-auto overscroll-x-contain text-sm -outline-offset-2 [--side:9rem] sm:[--side:17rem]',
        className,
      )}
    >
      <p role="status" className="sr-only">
        {said}
      </p>
      <div className="relative flex min-h-full flex-col" style={{ width: `calc(var(--side) + ${width}px)` }}>
        <div className="sticky top-0 z-20 flex h-control-lg border-b bg-background">
          <div className="sticky left-0 z-10 w-(--side) shrink-0 border-r bg-background" />
          <div aria-hidden className="relative flex-1 text-muted-foreground text-xs">
            {months.map((m) => (
              <span
                key={m.day}
                className="absolute inset-y-0 flex items-center gap-1 whitespace-nowrap pl-2"
                style={{ left: x(m.day) }}
              >
                {m.name}
                {m.year && <span className="font-medium text-foreground">{m.year}</span>}
              </span>
            ))}
            {today !== undefined && (
              <span
                className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-sm bg-foreground px-1.5 py-0.5 text-background"
                style={{ left: x(today) }}
              >
                {short(today)}
              </span>
            )}
          </div>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-(--side) z-0">
          {weeks.map((day) => (
            <span key={day} className="absolute inset-y-0 w-px bg-border/45" style={{ left: x(day) }} />
          ))}
          {months.map((m) => (
            <span key={m.day} className="absolute inset-y-0 w-px bg-border" style={{ left: x(m.day) }} />
          ))}
          {today !== undefined && (
            <span className="absolute inset-y-0 w-px bg-foreground" style={{ left: x(today) }} />
          )}
        </div>

        {sections.map((section) => (
          <div key={section.id}>
            {section.title && (
              <Heading className="relative border-b bg-sunken">
                <span className="sticky left-0 inline-flex h-control-md items-center px-4 font-medium">
                  {section.title}
                </span>
              </Heading>
            )}
            <ul>
              {section.rows.map((row) => {
                const { start, end } = place(row)
                const long = Math.max(px, x(end + 1) - x(start))
                const held = drag?.id === row.id
                return (
                  <li key={row.id} className="relative flex h-13 border-b border-border/60">
                    <div className="sticky left-0 z-10 flex w-(--side) shrink-0 items-center gap-2 border-r bg-background px-4">
                      {onOpen ? (
                        <Button
                          variant="link"
                          onClick={() => onOpen(row)}
                          className="block min-w-0 flex-1 text-left text-foreground no-underline hover:underline max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:leading-tight sm:truncate"
                        >
                          {row.name}
                        </Button>
                      ) : (
                        <span className="min-w-0 flex-1 font-medium max-sm:line-clamp-2 max-sm:leading-tight sm:truncate">
                          {row.name}
                        </span>
                      )}
                      {renderSide?.(row)}
                    </div>
                    <div className="relative flex-1">
                      {/* biome-ignore lint/a11y/useSemanticElements: it holds two handles, which a button may not */}
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={spoken(row, start, end)}
                        aria-roledescription={onChange ? 'bar, movable with the arrow keys' : undefined}
                        data-held={held || undefined}
                        onPointerDown={(event) => down(event, row)}
                        onPointerMove={move}
                        onPointerUp={() => up(row)}
                        onPointerCancel={() => setDrag(null)}
                        onClick={() => {
                          if (!moved.current) onOpen?.(row)
                          moved.current = false
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') onOpen?.(row)
                          keys(event, row)
                        }}
                        style={{
                          left: x(start),
                          width: long,
                          ['--bar' as string]: row.color ?? 'var(--foreground)',
                        }}
                        className={cn(
                          'group/bar absolute top-1/2 h-7 -translate-y-1/2 touch-none select-none overflow-hidden rounded-sm bg-card ring-1 ring-(--bar)/45 ring-inset',
                          onChange ? 'cursor-grab data-held:cursor-grabbing' : 'cursor-pointer',
                          held && 'z-10 shadow-md',
                        )}
                      >
                        <span className="absolute inset-0 origin-left bg-(--bar)/14" />
                        <span
                          className="absolute inset-y-0 left-0 bg-(--bar)/38"
                          style={{ width: `${Math.round((row.progress ?? 0) * 100)}%` }}
                        />
                        {onChange && (
                          <>
                            <span
                              data-edge="start"
                              className="absolute inset-y-0 left-0 z-10 w-2 cursor-ew-resize"
                            />
                            <span
                              data-edge="end"
                              className="absolute inset-y-0 right-0 z-10 w-2 cursor-ew-resize"
                            />
                          </>
                        )}
                        {row.marks?.map((mark) => (
                          <span
                            key={mark.id}
                            title={`${mark.name}, ${short(dayOf(mark.at))}`}
                            className={cn(
                              'absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-(--bar)',
                              mark.done ? 'bg-(--bar)' : 'bg-card',
                            )}
                            style={{ left: x(dayOf(mark.at)) - x(start) }}
                          />
                        ))}
                      </div>
                      {held && (
                        <span
                          className="pointer-events-none absolute top-0 z-20 -translate-y-1/2 whitespace-nowrap rounded-sm bg-foreground px-1.5 py-0.5 text-background text-xs"
                          style={{ left: x(start) }}
                        >
                          {short(start)} to {short(end)}
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
        {/* Below the last row the column of names goes on, so that no line runs into it. */}
        <div aria-hidden className="sticky left-0 z-10 w-(--side) flex-1 border-r bg-background" />
      </div>
    </section>
  )
}
