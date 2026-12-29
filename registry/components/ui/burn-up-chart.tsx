'use client'

import { useState } from 'react'
import {
  ChartAxes,
  ChartDot,
  ChartFigure,
  ChartPlot,
  ChartReadout,
  linePath,
  niceTicks,
  plainNumber,
  pointerShare,
} from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface BurnDay {
  /** The day as it is read: "Mon 4 Jan". */
  label: string
  /** How much there is to do in all, as known on this day. */
  scope: number
  /** How much is finished. Left out for days that are still to come. */
  done?: number
  /** How much is finished or begun. */
  started?: number
  /** Nobody works on this day, so the plan stands still. */
  off?: boolean
}

export interface BurnUpChartProps {
  label: string
  days: BurnDay[]
  /** What is counted: "points", "pages". */
  unit?: string
  height?: number
  className?: string
}

/** The even pace that would finish everything on the last day. Days off are flat. */
export function plannedPace(days: BurnDay[]) {
  const goal = days.at(-1)?.scope ?? 0
  const working = days.filter((day) => !day.off).length || 1
  let sum = 0
  return days.map((day) => {
    if (!day.off) sum += goal / working
    return sum
  })
}

/**
 * Is it going to be finished in time? The grey line is all there is to do, the dashed one an even pace
 * and the filled one what is done. Above the dashed line is good.
 */
export function BurnUpChart({ label, days, unit = 'points', height = 220, className }: BurnUpChartProps) {
  const [at, setAt] = useState<number | null>(null)
  const pace = plannedPace(days)
  const most = Math.max(1, ...days.map((d) => d.scope))
  const ticks = niceTicks(0, most, 4)
  const top = ticks.at(-1) ?? most
  const x = (i: number) => (days.length > 1 ? (i / (days.length - 1)) * 100 : 50)
  const y = (value: number) => 100 - (value / top) * 100
  const line = (read: (day: BurnDay, i: number) => number | undefined) =>
    linePath(
      days.map((day, i) => {
        const value = read(day, i)
        return value === undefined ? undefined : [x(i), y(value)]
      }),
    )
  const now = days.findLastIndex((d) => d.done !== undefined)
  const area = (path: string) => (now > 0 ? `${path}L${x(now)} 100L0 100Z` : '')
  const done = line((d) => d.done)
  const say = (n: number) => `${plainNumber(Math.round(n * 10) / 10)} ${unit}`
  const day = at === null ? undefined : days[at]
  const rows = (d: BurnDay, i: number) => [
    { name: 'To do in all', value: say(d.scope), color: 'var(--muted-foreground)' },
    ...(d.started !== undefined
      ? [{ name: 'Begun', value: say(d.started), color: 'var(--border-strong)' }]
      : []),
    ...(d.done !== undefined ? [{ name: 'Finished', value: say(d.done), color: 'var(--active)' }] : []),
    { name: 'Even pace', value: say(pace[i] ?? 0) },
  ]
  const step = Math.max(1, Math.ceil(days.length / 5))
  return (
    <ChartFigure
      data-slot="burn-up-chart"
      label={label}
      empty={days.length === 0}
      className={className}
      table={{
        head: ['Day', 'To do in all', 'Begun', 'Finished', 'Even pace'],
        rows: days.map((d, i) => [
          d.label,
          d.scope,
          d.started ?? '',
          d.done ?? '',
          Math.round((pace[i] ?? 0) * 10) / 10,
        ]),
      }}
    >
      <ChartAxes
        height={height}
        yTicks={ticks.map((t) => ({ at: y(t), text: plainNumber(t) }))}
        xTicks={days.flatMap((d, i) =>
          i % step === 0 || i === days.length - 1 ? [{ at: x(i), text: d.label }] : [],
        )}
      >
        {/* Days off as bands, so a flat line there needs no words. */}
        {days.map((d, i) =>
          d.off ? (
            <span
              key={i}
              className="absolute inset-y-0 bg-foreground/4"
              style={{
                left: `${Math.max(0, x(i - 0.5))}%`,
                width: `${100 / Math.max(1, days.length - 1)}%`,
                maxWidth: `${100 - x(i - 0.5)}%`,
              }}
            />
          ) : null,
        )}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible [&_path]:[vector-effect:non-scaling-stroke]"
        >
          <path d={area(line((d) => d.started))} className="fill-foreground/6" />
          <path d={line((d) => d.started)} fill="none" className="stroke-border-strong" strokeWidth="1.5" />
          <path d={area(done)} className="fill-active/14" />
          <path
            d={line((_, i) => pace[i])}
            fill="none"
            className="stroke-muted-foreground"
            strokeWidth="1.5"
            strokeDasharray="2 5"
            strokeLinecap="round"
          />
          <path d={line((d) => d.scope)} fill="none" className="stroke-muted-foreground" strokeWidth="1.5" />
          <path d={done} fill="none" className="stroke-active" strokeWidth="2.25" strokeLinejoin="round" />
        </svg>
        {at === null && now >= 0 && <ChartDot x={x(now)} y={y(days[now]?.done ?? 0)} className="bg-active" />}
        {day && at !== null && (
          <>
            <span className="absolute inset-y-0 w-px bg-border-strong" style={{ left: `${x(at)}%` }} />
            <ChartReadout
              x={x(at)}
              y={y(Math.max(day.done ?? 0, pace[at] ?? 0))}
              title={day.label}
              rows={rows(day, at)}
            />
          </>
        )}
      </ChartAxes>
      <ChartPlot
        label={`${label}, by day`}
        count={days.length}
        at={at}
        onAt={setAt}
        start={Math.max(0, now)}
        say={(i) => {
          const d = days[i]
          return d
            ? `${d.label}: ${rows(d, i)
                .map((r) => `${r.name} ${r.value}`)
                .join(', ')}`
            : ''
        }}
        onPointerMove={(event) => setAt(Math.round(pointerShare(event).x * (days.length - 1)))}
        className={cn('absolute top-2 right-0 left-11')}
        style={{ height }}
      />
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 pl-11 text-muted-foreground text-xs">
        {(
          [
            ['To do in all', 'h-0.5 bg-muted-foreground'],
            ['Even pace', 'h-0 border-muted-foreground border-t-2 border-dotted'],
            ['Begun', 'h-2 rounded-xs bg-foreground/15'],
            ['Finished', 'h-0.5 bg-active'],
          ] as const
        ).map(([name, look]) => (
          <span key={name} className="flex items-center gap-1.5">
            <span aria-hidden className={cn('w-3.5 shrink-0', look)} /> {name}
          </span>
        ))}
      </figcaption>
    </ChartFigure>
  )
}
