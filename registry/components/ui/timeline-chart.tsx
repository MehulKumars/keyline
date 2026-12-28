'use client'

import { MinusIcon, PlusIcon, WarningIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useBox } from '@/hooks/use-box'
import { ChartFigure, ChartPlot, clamp } from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface TimelineSpan {
  name: string
  /** Who or what it runs on. Lanes appear in the order they first come up. */
  lane: string
  /** Milliseconds since 1970, or any number `formatTime` understands. */
  start: number
  end: number
  /** `planned` is drawn hollow, `failed` in the warning colour with an icon. */
  state?: 'done' | 'planned' | 'failed'
}

export interface TimelineChartProps {
  label: string
  spans: TimelineSpan[]
  /** For the axis and the readout. */
  formatTime: (time: number) => string
  /** How long something took: "4 min", "3 weeks". */
  formatLength: (length: number) => string
  /** Distance between lines on the axis when not zoomed in. */
  tick: number
  /** Draws a line at this time, with a word on it. */
  now?: { at: number; name: string }
  className?: string
}

const ROW = 34
const BAR = 26
const ZOOM = [1, 2, 4, 8]
const WORD = { done: '', planned: 'planned', failed: 'failed' }

type Side = 'inside' | 'after' | 'before' | 'none'

/** About how wide a name is at `text-xs`, a little too wide rather than too narrow. */
const nameWidth = (span: TimelineSpan) =>
  [...span.name].reduce(
    (n, c) => n + (/[iltfrjI .,:'|]/.test(c) ? 3.8 : /[mwMW@]/.test(c) ? 11 : /[A-Z]/.test(c) ? 8.6 : 7.3),
    0,
  ) + (span.state === 'failed' ? 18 : 0)

/**
 * Gives every span in a lane a row, and its name a place where it covers nothing: inside the bar, after it,
 * before it, or beside it on a row of its own. Only when none of that fits is the name left to the readout.
 */
function arrange(spans: TimelineSpan[], px: (time: number) => number, wide: number) {
  /** How far each row is taken, names included. */
  const ends: number[] = []
  const places = spans.map((span) => {
    const from = px(span.start)
    const to = px(span.end)
    const name = nameWidth(span) + 14
    const free = ends.flatMap((end, row) => (end <= from + 0.5 ? row : []))
    if (!free.length) free.push(ends.length)
    const next = spans.find((s) => s !== span && s.start >= span.end)
    const limit = Math.min(wide, next ? px(next.start) : wide)
    const room = free.find((row) => (ends[row] ?? 0) + name <= from)
    let row = free[0] as number
    let side: Side = 'none'
    if (to - from >= name + 6) side = 'inside'
    else if (to + name <= limit) side = 'after'
    else if (room !== undefined) {
      side = 'before'
      row = room
    } else if (to + name <= wide) side = 'after'
    else if (name <= from) {
      side = 'before'
      row = ends.length
    }
    ends[row] = side === 'after' ? to + name : to
    return { span, row, side }
  })
  return { places, rows: ends.length }
}

/** What ran when, on which lane, and what overlapped. Plus and minus zoom, arrow keys go from span to span. */
export function TimelineChart({
  label,
  spans,
  formatTime,
  formatLength,
  tick,
  now,
  className,
}: TimelineChartProps) {
  const [at, setAt] = useState<number | null>(null)
  const [level, setLevel] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const box = useBox(track)
  const zoom = ZOOM[level] as number
  const sorted = [...spans].sort((a, b) => a.start - b.start || a.end - b.end)
  const low = Math.floor(Math.min(...spans.map((s) => s.start)) / tick) * tick
  const high = Math.max(
    low + tick,
    Math.ceil(Math.max(...spans.map((s) => s.end), now?.at ?? -Infinity) / tick) * tick,
  )
  const x = (time: number) => ((time - low) / (high - low)) * 100

  const wide = box?.width ?? 640
  const px = (time: number) => (x(time) / 100) * wide
  const names = [...new Set(spans.map((s) => s.lane))]
  const lanes = names.map((name) => {
    const own = sorted.filter((s) => s.lane === name)
    const { places, rows } = arrange(own, px, wide)
    return { name, places, height: rows * ROW + 10 }
  })

  const step = tick / zoom
  const ticks = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step)
  const every = Math.max(1, Math.ceil((ticks.length * 64) / (wide || 640)))
  const span = at === null ? undefined : sorted[at]
  const say = (s?: TimelineSpan) =>
    s
      ? `${s.name} on ${s.lane}, ${formatTime(s.start)} to ${formatTime(s.end)}, ${formatLength(s.end - s.start)}${s.state && s.state !== 'done' ? `, ${WORD[s.state]}` : ''}`
      : ''
  // The word on the now line needs the room of the date under it.
  const nearNow = (t: number) => !!now && (Math.abs(x(t) - x(now.at)) / 100) * wide < 56
  const change = (by: number) => setLevel((l) => clamp(l + by, 0, ZOOM.length - 1))

  // Keep the span being read in the middle while moving or zooming.
  useEffect(() => {
    const el = scroller.current
    if (!el || !span || level === 0 || !el.contains(document.activeElement)) return
    const middle = ((x((span.start + span.end) / 2) / 100) * (track.current?.offsetWidth ?? 0)) | 0
    el.scrollLeft = middle - el.clientWidth / 2
  })

  return (
    <ChartFigure
      data-slot="timeline-chart"
      label={label}
      empty={!spans.length}
      className={className}
      table={{
        head: ['Name', 'Lane', 'Start', 'End', 'Length', 'State'],
        rows: sorted.map((s) => [
          s.name,
          s.lane,
          formatTime(s.start),
          formatTime(s.end),
          formatLength(s.end - s.start),
          s.state ?? 'done',
        ]),
      }}
    >
      <div className="mb-3 flex items-center gap-1">
        <p aria-hidden className="mr-auto min-w-0 text-muted-foreground text-sm tabular-nums">
          {span ? (
            <>
              <span className="font-medium text-foreground">{span.name}</span>, {formatTime(span.start)} to{' '}
              {formatTime(span.end)}, {formatLength(span.end - span.start)}
              {span.state && span.state !== 'done' && `, ${WORD[span.state]}`}
            </>
          ) : (
            `${formatTime(low)} to ${formatTime(high)}`
          )}
        </p>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Zoom out"
          disabled={level === 0}
          onClick={() => change(-1)}
        >
          <MinusIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Zoom in"
          disabled={level === ZOOM.length - 1}
          onClick={() => change(1)}
        >
          <PlusIcon />
        </Button>
      </div>
      <div className="grid @lg:grid-cols-[8rem_minmax(0,1fr)]">
        <div aria-hidden className="@max-lg:hidden">
          {lanes.map((lane) => (
            <div
              key={lane.name}
              style={{ height: lane.height }}
              className="flex items-center border-border border-t pr-3 text-sm"
            >
              <span className="truncate" title={lane.name}>
                {lane.name}
              </span>
            </div>
          ))}
        </div>
        <div ref={scroller} className="overflow-x-auto overflow-y-hidden">
          <ChartPlot
            ref={track}
            label={`${label}. Plus and minus zoom`}
            count={sorted.length}
            at={at}
            onAt={setAt}
            say={(i) => say(sorted[i])}
            onKeyDown={(e) => {
              if (e.key === '+' || e.key === '=') change(1)
              else if (e.key === '-') change(-1)
              else return
              e.preventDefault()
            }}
            className="touch-auto pb-7 outline-offset-0"
            style={{ width: `${zoom * 100}%` }}
          >
            {ticks.map((t, i) => (
              <span
                key={t}
                className="absolute top-0 bottom-7 w-px bg-border"
                style={{ left: `${x(t)}%`, translate: `${-x(t)}% 0` }}
              >
                {i % every === 0 && !nearNow(t) && (
                  <span
                    className="absolute top-full mt-1.5 whitespace-nowrap text-muted-foreground text-xs tabular-nums"
                    style={{ transform: `translateX(${-x(t)}%)` }}
                  >
                    {formatTime(t)}
                  </span>
                )}
              </span>
            ))}
            {/* Before the lanes, so bars and names lie on top of it. */}
            {now && (
              <span
                className="-translate-x-1/2 absolute top-0 bottom-7 w-0.5 bg-foreground"
                style={{ left: `${x(now.at)}%` }}
              >
                <span className="-translate-x-1/2 absolute top-full left-1/2 mt-1 whitespace-nowrap rounded-sm bg-foreground px-1.5 py-0.5 text-background text-xs">
                  {now.name}
                </span>
              </span>
            )}
            {lanes.map((lane) => (
              <div
                key={lane.name}
                className="relative border-border border-t @max-lg:pt-5 @max-lg:box-content"
                style={{ height: lane.height }}
              >
                <span className="absolute top-1 left-0 bg-background pr-2 text-muted-foreground text-xs @lg:hidden">
                  {lane.name}
                </span>
                <div className="relative h-full">
                  {lane.places.map(({ span: s, row, side }) => {
                    const i = sorted.indexOf(s)
                    return (
                      <div
                        key={`${s.name}${s.start}`}
                        className="absolute flex items-center"
                        onPointerEnter={() => setAt(i)}
                        style={{
                          left: `${x(s.start)}%`,
                          // Two pixels of page between bars that touch.
                          width: `calc(${x(s.end) - x(s.start)}% - 2px)`,
                          top: 5 + row * ROW + (ROW - BAR) / 2,
                          height: BAR,
                        }}
                      >
                        <span className="h-full w-full min-w-1 rounded-sm bg-background">
                          <span
                            className={cn(
                              'flex h-full items-center rounded-sm border text-xs',
                              side === 'inside' && 'px-2',
                              s.state === 'planned'
                                ? 'border-muted-foreground border-dashed'
                                : s.state === 'failed'
                                  ? 'border-destructive bg-destructive/20'
                                  : 'border-chart-1 bg-chart-1/25',
                              at === i && 'outline-2 outline-foreground outline-offset-1',
                            )}
                          >
                            {side === 'inside' && <Name span={s} />}
                          </span>
                        </span>
                        {(side === 'after' || side === 'before') && (
                          <span
                            className={cn(
                              'pointer-events-none absolute mx-1 bg-background px-0.5 text-xs',
                              side === 'before' ? 'right-full' : 'left-full',
                            )}
                          >
                            <Name span={s} />
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </ChartPlot>
        </div>
      </div>
    </ChartFigure>
  )
}

function Name({ span }: { span: TimelineSpan }) {
  return (
    <span className="flex items-center gap-1 whitespace-nowrap text-foreground">
      {span.state === 'failed' && <WarningIcon weight="bold" className="size-3.5 text-destructive-text" />}
      {span.name}
    </span>
  )
}
