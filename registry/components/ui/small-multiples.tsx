'use client'

import { useState } from 'react'
import { ChartDot, ChartFigure, ChartPlot, clamp, linePath, niceTicks, plainNumber } from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface SmallMultiplesProps {
  label: string
  /** The moments along the bottom, the same for every picture. */
  x: string[]
  series: { name: string; data: number[] }[]
  /** The one the text is about. It gets the colour. */
  highlight?: string
  format?: (value: number) => string
  className?: string
}

/** One little line per name, all on the same scale, so heights can be compared across pictures. */
export function SmallMultiples({
  label,
  x,
  series,
  highlight,
  format = plainNumber,
  className,
}: SmallMultiplesProps) {
  const [at, setAt] = useState<number | null>(null)
  const values = series.flatMap((s) => s.data)
  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values))
  const bottom = ticks[0] as number
  const top = ticks.at(-1) as number
  const last = x.length - 1
  const px = (i: number) => (last < 1 ? 50 : (i / last) * 100)
  const py = (v: number) => 100 - ((v - bottom) / (top - bottom)) * 100
  const read = at ?? last

  return (
    <ChartFigure
      data-slot="small-multiples"
      label={label}
      empty={!values.length || !x.length}
      className={className}
      table={{
        head: ['Name', ...x],
        rows: series.map((s) => [s.name, ...s.data.map(format)]),
      }}
    >
      <figcaption aria-hidden className="mb-4 text-muted-foreground text-sm tabular-nums">
        <span className="font-medium text-foreground">{x[read]}</span>, every picture from {format(bottom)} to{' '}
        {format(top)}
      </figcaption>
      <ChartPlot
        label={label}
        count={x.length}
        at={at}
        onAt={setAt}
        start={last}
        say={(i) => `${x[i]}: ${series.map((s) => `${s.name} ${format(s.data[i] ?? 0)}`).join(', ')}`}
        className="grid grid-cols-2 gap-x-6 gap-y-7 @lg:grid-cols-3 @3xl:grid-cols-4"
      >
        {series.map((s) => {
          const loud = s.name === highlight
          const color = loud ? 'var(--chart-1)' : 'var(--muted-foreground)'
          const value = s.data[read]
          return (
            // The padding holds the half of the last dot that sticks out.
            <div key={s.name} className="min-w-0 pr-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span
                  className={cn('truncate', loud ? 'font-semibold' : 'text-muted-foreground')}
                  title={s.name}
                >
                  {s.name}
                </span>
                <span className={cn('tabular-nums', loud && 'font-semibold')}>
                  {value === undefined ? 'None' : format(value)}
                </span>
              </div>
              <div
                className="relative mt-2 h-16 border-border-strong border-b"
                onPointerMove={(e) => {
                  const box = e.currentTarget.getBoundingClientRect()
                  setAt(clamp(Math.round(((e.clientX - box.left) / (box.width || 1)) * last), 0, last))
                }}
              >
                <span className="absolute inset-x-0 top-0 border-border border-t" />
                {at !== null && (
                  <span className="absolute inset-y-0 w-px bg-border-strong" style={{ left: `${px(at)}%` }} />
                )}
                <svg
                  aria-hidden
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full overflow-visible"
                >
                  {loud && (
                    <path
                      d={`${linePath(s.data.map((v, i) => [px(i), py(v)]))}L${px(s.data.length - 1)} ${py(0)}L${px(0)} ${py(0)}Z`}
                      className="fill-chart-1/10"
                    />
                  )}
                  <path
                    d={linePath(s.data.map((v, i) => [px(i), py(v)]))}
                    fill="none"
                    stroke={color}
                    strokeWidth={loud ? 2 : 1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                {value !== undefined && (
                  <ChartDot x={px(read)} y={py(value)} color={color} className="size-2" />
                )}
              </div>
            </div>
          )
        })}
      </ChartPlot>
    </ChartFigure>
  )
}
