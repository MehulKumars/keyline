'use client'

import { type ComponentProps, useState } from 'react'
import { cn } from '@/lib/cn'

export interface SparklineProps extends Omit<ComponentProps<'span'>, 'children'> {
  data: number[]
  /** What the line measures, such as "Signups, last 14 days". */
  label: string
  format?: (value: number) => string
  /** Fixed lowest and highest value. Without it the line fills the height, which makes small changes look big. */
  range?: [low: number, high: number]
}

const number = /* @__PURE__ */ new Intl.NumberFormat('en')

/** The shape of a series beside a figure. No axes: pair it with the number it explains. */
export function Sparkline({
  data,
  label,
  format = (v) => number.format(v),
  range,
  className,
  ...props
}: SparklineProps) {
  const [at, setAt] = useState<number | null>(null)
  const low = Math.min(...data)
  const high = Math.max(...data)
  const x = (i: number) => (data.length < 2 ? 50 : (i / (data.length - 1)) * 100)
  const [bottom, top] = range ?? [low, high]
  const y = (v: number) => (top === bottom ? 50 : 92 - ((v - bottom) / (top - bottom)) * 84)
  const spoken = data.length
    ? `${label}: from ${format(data[0] as number)} to ${format(data.at(-1) as number)}, lowest ${format(low)}, highest ${format(high)}`
    : `${label}: no data`
  const point = at === null ? undefined : data[at]
  return (
    <span
      data-slot="sparkline"
      role="img"
      aria-label={spoken}
      className={cn(
        'relative block h-8 w-28 text-chart-1',
        '[--surface:var(--background)] in-[.panel]:[--surface:var(--panel)] in-[.bg-popover]:[--surface:var(--popover)]',
        className,
      )}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        const i = Math.round(((e.clientX - box.left) / (box.width || 1)) * (data.length - 1))
        setAt(Math.min(data.length - 1, Math.max(0, i)))
      }}
      onPointerLeave={() => setAt(null)}
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="size-full overflow-visible"
      >
        <path
          d={data.length ? data.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('') : 'M0 50L100 50'}
          fill="none"
          stroke="currentColor"
          strokeWidth={data.length ? 2 : 1}
          strokeDasharray={data.length ? undefined : '3 4'}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {point !== undefined && at !== null && (
        <>
          <span
            aria-hidden
            className="absolute size-2 -translate-1/2 rounded-full bg-current ring-(color:--surface) ring-2"
            style={{ left: `${x(at)}%`, top: `${y(point)}%` }}
          />
          <span
            aria-hidden
            className="-translate-x-1/2 pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-sm bg-popover px-1.5 py-0.5 text-popover-foreground text-xs tabular-nums shadow-md"
            style={{ left: `${x(at)}%` }}
          >
            {format(point)}
          </span>
        </>
      )}
    </span>
  )
}
