'use client'

import { type ReactNode, useState } from 'react'
import { ChartFigure, ChartPlot, clamp, plainNumber } from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface RingProps {
  /** What the share is of, such as "Seats sold for Friday". */
  label: string
  value: number
  total: number
  /** What the full part is called: "sold". */
  name: string
  /** What the empty part is called: "left". */
  restName: string
  format?: (value: number) => string
  /** Width in pixels. */
  size?: number
  className?: string
  /** A line under the ring, when the figure needs one more fact. */
  children?: ReactNode
}

/** One share of one whole, with the figure inside. For two or more parts use Donut chart. */
export function Ring({
  label,
  value,
  total,
  name,
  restName,
  format = plainNumber,
  size = 160,
  className,
  children,
}: RingProps) {
  const [at, setAt] = useState<number | null>(null)
  const raw = total > 0 ? (value / total) * 100 : 0
  const share = clamp(raw, 0, 100)
  // Never say 100% or 0% before it is true.
  const shown = raw > 0 && raw < 1 ? 1 : raw > 99 && raw < 100 ? 99 : Math.round(raw)
  const rest = at === 1
  const words = (i: number) =>
    i === 1
      ? `${format(Math.max(0, total - value))} ${restName}, ${Math.max(0, 100 - shown)}%`
      : `${format(value)} of ${format(total)} ${name}, ${shown}%`
  const thick = 9
  const r = 50 - thick / 2
  // The gap keeps the two parts apart without a line around either.
  const gap = share > 0 && share < 100 ? 1.2 : 0
  const arc = (from: number, length: number, className: string) =>
    length > 0 && (
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        pathLength={100}
        strokeWidth={thick}
        strokeDasharray={`${length} 100`}
        strokeDashoffset={-from}
        className={className}
      />
    )

  return (
    <ChartFigure
      data-slot="ring"
      label={label}
      empty={total <= 0}
      className={cn('max-w-full', className)}
      style={total > 0 ? { width: size } : undefined}
      table={{
        head: ['Part', 'Amount', 'Share'],
        rows: [
          [name, format(value), `${shown}%`],
          [restName, format(Math.max(0, total - value)), `${Math.max(0, 100 - shown)}%`],
        ],
      }}
    >
      <ChartPlot
        label={label}
        count={2}
        at={at}
        onAt={setAt}
        say={words}
        className="aspect-square w-full rounded-full"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          const turn = Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY)
          setAt(((turn / (2 * Math.PI)) * 100 + 100) % 100 <= share ? 0 : 1)
        }}
      >
        <svg aria-hidden viewBox="0 0 100 100" className="-rotate-90 size-full">
          {arc(share + gap / 2, 100 - share - gap, cn('stroke-chart-1/20', rest && 'stroke-chart-1/40'))}
          {arc(gap / 2, Math.max(share - gap, 0.6), 'stroke-chart-1')}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="font-semibold text-3xl">{rest ? Math.max(0, 100 - shown) : shown}%</span>
          <span className="mx-auto max-w-[80%] text-muted-foreground text-sm">{rest ? restName : name}</span>
        </div>
      </ChartPlot>
      <figcaption className="mt-3 text-center text-muted-foreground text-sm tabular-nums">
        {rest
          ? `${format(Math.max(0, total - value))} ${restName}`
          : raw > 100
            ? `${format(value - total)} over ${format(total)}`
            : `${format(value)} of ${format(total)}`}
        {children && <span className="block">{children}</span>}
      </figcaption>
    </ChartFigure>
  )
}
