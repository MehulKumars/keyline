'use client'

import { useState } from 'react'
import {
  ChartAxes,
  ChartDot,
  ChartFigure,
  ChartPlot,
  ChartReadout,
  niceTicks,
  plainNumber,
  pointerShare,
} from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface ScatterPoint {
  name: string
  x: number
  y: number
  /** One of up to three groups. Give all points one, or none. */
  group?: string
}

export interface ScatterChartProps {
  label: string
  points: ScatterPoint[]
  /** What the sideways number is, with its unit: "Price in euro". */
  xLabel: string
  yLabel: string
  /** Points to name on the picture. Choose the two or three the text talks about. */
  named?: string[]
  formatX?: (value: number) => string
  formatY?: (value: number) => string
  height?: number
  className?: string
}

/* A shape as well as a colour, for people who cannot tell the colours apart. */
const SHAPE = ['rounded-full', 'rotate-45 rounded-none', 'rounded-none']

/** Whether two numbers go together, and who does not follow. One dot per thing. */
export function ScatterChart({
  label,
  points,
  xLabel,
  yLabel,
  named = [],
  formatX = plainNumber,
  formatY = plainNumber,
  height = 280,
  className,
}: ScatterChartProps) {
  const [at, setAt] = useState<number | null>(null)
  // Left to right, so the arrow keys walk the picture the way the eye does.
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  const groups = [...new Set(points.flatMap((p) => p.group ?? []))].slice(0, 3)
  const range = (values: number[]) => niceTicks(Math.min(...values, Infinity), Math.max(...values, -Infinity))
  const xs = points.length ? range(points.map((p) => p.x)) : [0, 1]
  const ys = points.length ? range(points.map((p) => p.y)) : [0, 1]
  const place = (v: number, ticks: number[]) => {
    const low = ticks[0] as number
    return ((v - low) / ((ticks.at(-1) as number) - low)) * 100
  }
  const x = (p: ScatterPoint) => place(p.x, xs)
  const y = (p: ScatterPoint) => 100 - place(p.y, ys)
  const kind = (p: ScatterPoint) => Math.max(0, groups.indexOf(p.group ?? ''))
  const point = at === null ? undefined : sorted[at]

  return (
    <ChartFigure
      data-slot="scatter-chart"
      label={label}
      empty={!points.length}
      className={className}
      table={{
        head: ['Name', xLabel, yLabel, ...(groups.length ? ['Group'] : [])],
        rows: sorted.map((p) => [
          p.name,
          formatX(p.x),
          formatY(p.y),
          ...(groups.length ? [p.group ?? ''] : []),
        ]),
      }}
    >
      <div aria-hidden className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs">
        <span className="text-muted-foreground">{yLabel}</span>
        {groups.length > 1 && (
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            {groups.map((g, i) => (
              <span key={g} className="flex items-center gap-2 text-muted-foreground">
                <span className={cn('size-2.5', SHAPE[i])} style={{ background: `var(--chart-${i + 1})` }} />
                {g}
              </span>
            ))}
          </span>
        )}
      </div>
      <div className="relative flow-root">
        <ChartAxes
          height={height}
          yTicks={ys.map((t) => ({ at: 100 - place(t, ys), text: formatY(t) }))}
          xTicks={xs.map((t) => ({ at: place(t, xs), text: formatX(t) }))}
        >
          {sorted.map((p, i) => (
            <ChartDot
              key={p.name}
              x={x(p)}
              y={y(p)}
              color={`var(--chart-${kind(p) + 1})`}
              className={cn(SHAPE[kind(p)], at === i ? 'z-1 size-3.5' : point && 'opacity-50')}
            />
          ))}
          {sorted
            .filter((p) => named.includes(p.name))
            .map((p) => (
              <span
                key={p.name}
                className="absolute whitespace-nowrap bg-background px-0.5 font-medium text-xs"
                style={{
                  left: `${x(p)}%`,
                  top: `${y(p)}%`,
                  transform:
                    x(p) > 65 ? 'translate(calc(-100% - 0.625rem), -50%)' : 'translate(0.625rem, -50%)',
                }}
              >
                {p.name}
              </span>
            ))}
          {point && (
            <ChartReadout
              x={x(point)}
              y={y(point)}
              title={point.name}
              rows={[
                { name: yLabel, value: formatY(point.y) },
                { name: xLabel, value: formatX(point.x) },
              ]}
              note={point.group}
            />
          )}
        </ChartAxes>
        <ChartPlot
          label={label}
          count={sorted.length}
          at={at}
          onAt={setAt}
          say={(i) => {
            const p = sorted[i] as ScatterPoint
            return `${p.name}: ${xLabel} ${formatX(p.x)}, ${yLabel} ${formatY(p.y)}`
          }}
          className="absolute top-2 right-0 left-11"
          style={{ height }}
          // The nearest dot answers, so nobody has to hit ten pixels.
          onPointerMove={(e) => {
            const p = pointerShare(e)
            const far = sorted.map((d) =>
              Math.hypot((x(d) / 100 - p.x) * p.width, (y(d) / 100 - p.y) * p.height),
            )
            const near = Math.min(...far)
            setAt(near < 48 ? far.indexOf(near) : null)
          }}
        />
      </div>
      <p aria-hidden className="text-right text-muted-foreground text-xs">
        {xLabel}
      </p>
    </ChartFigure>
  )
}
