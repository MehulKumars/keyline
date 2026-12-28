'use client'

import { useState } from 'react'
import {
  ChartAxes,
  ChartDot,
  ChartFigure,
  ChartPlot,
  ChartReadout,
  clamp,
  linePath,
  niceTicks,
  plainNumber,
  pointerShare,
} from '@/lib/chart-base'

export interface RangePoint {
  /** The moment, as people read it: "14:00", "Tue". */
  x: string
  low: number
  high: number
  /** Leave out for moments that have not come yet. */
  value?: number
}

export interface RangeChartProps {
  label: string
  data: RangePoint[]
  /** Name of the line, set at its end. */
  current?: string
  /** Name of the band. */
  usual?: string
  format?: (value: number) => string
  height?: number
  className?: string
}

/** Today's line on top of what is normal, so the eye finds the moment that is not. */
export function RangeChart({
  label,
  data,
  current = 'Today',
  usual = 'Usual',
  format = plainNumber,
  height = 240,
  className,
}: RangeChartProps) {
  const [at, setAt] = useState<number | null>(null)
  const all = data.flatMap((d) => [d.low, d.high, ...(d.value === undefined ? [] : [d.value])])
  const ticks = niceTicks(Math.min(0, ...all), Math.max(...all, 0))
  const bottom = ticks[0] as number
  const top = ticks.at(-1) as number
  const x = (i: number) => (data.length < 2 ? 50 : (i / (data.length - 1)) * 100)
  const y = (v: number) => 100 - ((v - bottom) / (top - bottom)) * 100
  const lastRead = data.findLastIndex((d) => d.value !== undefined)
  const verdict = (d?: RangePoint) =>
    d?.value === undefined
      ? 'Not here yet'
      : d.value > d.high
        ? `${format(d.value - d.high)} above usual`
        : d.value < d.low
          ? `${format(d.low - d.value)} below usual`
          : 'Within the usual range'
  const say = (d?: RangePoint) =>
    d
      ? `${d.x}: ${d.value === undefined ? '' : `${current} ${format(d.value)}, `}${usual} ${format(d.low)} to ${format(d.high)}. ${verdict(d)}`
      : ''
  const every = Math.max(1, Math.ceil(data.length / 6))
  const band = data.length
    ? `${linePath(data.map((d, i) => [x(i), y(d.high)]))}${data
        .map((d, i) => `L${x(i)} ${y(d.low)}`)
        .reverse()
        .join('')}Z`
    : ''
  const end = data.at(-1)
  const lineY = lastRead < 0 ? 0 : y(data[lastRead]?.value as number)
  let usualY = end ? y((end.low + end.high) / 2) : 0
  // Both names sit at the right edge when the day is over, so push them apart.
  const room = (18 / height) * 100
  if (lastRead === data.length - 1 && Math.abs(usualY - lineY) < room)
    usualY = lineY + (usualY >= lineY ? room : -room)
  const point = at === null ? undefined : data[at]

  return (
    <ChartFigure
      data-slot="range-chart"
      label={label}
      empty={!data.length}
      className={className}
      table={{
        head: ['Time', `${usual}, low`, `${usual}, high`, current, 'Reading'],
        rows: data.map((d) => [
          d.x,
          format(d.low),
          format(d.high),
          d.value === undefined ? 'None yet' : format(d.value),
          verdict(d),
        ]),
      }}
    >
      <ChartAxes
        height={height}
        className="mr-14"
        yTicks={ticks.map((t) => ({ at: y(t), text: format(t) }))}
        xTicks={data.flatMap((d, i) => (i % every === 0 ? [{ at: x(i), text: d.x }] : []))}
      >
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <path d={band} className="fill-muted-foreground/20" />
          <path
            d={linePath(data.map((d, i) => (d.value === undefined ? undefined : [x(i), y(d.value)])))}
            fill="none"
            stroke="var(--chart-1)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {point && at !== null && (
          <span className="absolute inset-y-0 w-px bg-border-strong" style={{ left: `${x(at)}%` }} />
        )}
        {lastRead >= 0 && <ChartDot x={x(lastRead)} y={lineY} color="var(--chart-1)" />}
        {lastRead >= 0 && (
          <span
            className="-translate-y-1/2 absolute ml-2.5 whitespace-nowrap font-medium text-xs"
            style={{ left: `${x(lastRead)}%`, top: `${lineY}%` }}
          >
            {current}
          </span>
        )}
        <span
          className="-translate-y-1/2 absolute left-full ml-2.5 whitespace-nowrap text-muted-foreground text-xs"
          style={{ top: `${usualY}%` }}
        >
          {usual}
        </span>
        {point && at !== null && (
          <>
            {point.value !== undefined && <ChartDot x={x(at)} y={y(point.value)} color="var(--chart-1)" />}
            <ChartReadout
              x={x(at)}
              y={y(point.value ?? point.high)}
              title={point.x}
              rows={[
                ...(point.value === undefined
                  ? []
                  : [{ name: current, value: format(point.value), color: 'var(--chart-1)' }]),
                { name: usual, value: `${format(point.low)} to ${format(point.high)}` },
              ]}
              note={verdict(point)}
            />
          </>
        )}
      </ChartAxes>
      {/* Lies over the drawing, so the reading layer and the picture stay separate. */}
      <ChartPlot
        label={label}
        count={data.length}
        at={at}
        onAt={setAt}
        start={Math.max(0, lastRead)}
        say={(i) => say(data[i])}
        className="absolute top-2 right-14 left-11"
        style={{ height }}
        onPointerMove={(e) =>
          setAt(clamp(Math.round(pointerShare(e).x * (data.length - 1)), 0, data.length - 1))
        }
      />
    </ChartFigure>
  )
}
