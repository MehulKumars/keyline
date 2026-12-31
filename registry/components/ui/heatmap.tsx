'use client'

import { useState } from 'react'
import { cn } from '@/lib/cn'

export interface HeatmapProps {
  label: string
  /** One entry per day with a date as YYYY-MM-DD. Days between them count as zero. */
  data: { date: string; value: number }[]
  /** What one unit is, in the plural: "commits", "orders". */
  unit: string
  className?: string
}

const DAY = 86_400_000
const show = /* @__PURE__ */ new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const number = /* @__PURE__ */ new Intl.NumberFormat('en')
/* One hue from faint to full: more means darker (lighter in dark mode). */
const LEVEL = ['bg-secondary-hover', 'bg-chart-1/30', 'bg-chart-1/55', 'bg-chart-1/80', 'bg-chart-1']

/** Activity by day, laid out as weeks, starting on Monday. */
export function Heatmap({ label, data, unit, className }: HeatmapProps) {
  const [over, setOver] = useState<string>()
  const values = new Map(data.map((d) => [d.date, d.value]))
  const times = data.map((d) => Date.parse(d.date)).filter(Number.isFinite)
  if (!times.length)
    return (
      <p data-slot="heatmap" className={cn('text-muted-foreground text-sm', className)}>
        No {unit} recorded yet.
      </p>
    )
  const first = Math.min(...times)
  const last = Math.max(...times)
  const start = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY
  const days = Array.from({ length: Math.round((last - start) / DAY) + 1 }, (_, i) => {
    const time = start + i * DAY
    return { time, value: values.get(new Date(time).toISOString().slice(0, 10)) ?? 0 }
  })
  const peak = Math.max(1, ...days.map((d) => d.value))
  const level = (v: number) => (v <= 0 ? 0 : Math.ceil((v / peak) * 4))
  const say = (d: { time: number; value: number }) =>
    `${number.format(d.value)} ${unit} on ${show.format(d.time)}`
  const total = data.reduce((sum, d) => sum + d.value, 0)
  return (
    <figure data-slot="heatmap" aria-label={label} className={cn('grid w-fit max-w-full gap-2', className)}>
      {/* Right to left outside, so a narrow screen starts at the newest week. */}
      <div aria-hidden className="overflow-x-auto [direction:rtl]" onPointerLeave={() => setOver(undefined)}>
        <div className="grid w-fit grid-flow-col grid-rows-7 gap-0.5 [direction:ltr]">
          {days.map((d) => (
            <span
              key={d.time}
              title={say(d)}
              onPointerEnter={() => setOver(say(d))}
              className={cn(
                'size-3 rounded-xs hover:outline hover:outline-foreground',
                LEVEL[level(d.value)],
              )}
            />
          ))}
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-muted-foreground text-xs">
        <span className="tabular-nums">{over ?? `${number.format(total)} ${unit}`}</span>
        <span aria-hidden className="flex items-center gap-1">
          Less
          {LEVEL.map((c) => (
            <span key={c} className={cn('size-3 rounded-xs', c)} />
          ))}
          More
        </span>
      </figcaption>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {days
            .filter((d) => d.value > 0)
            .map((d) => (
              <tr key={d.time}>
                <td>{show.format(d.time)}</td>
                <td>{number.format(d.value)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </figure>
  )
}
