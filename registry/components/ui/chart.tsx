'use client'

import type { ReactNode } from 'react'
import { ResponsiveContainer, Tooltip } from 'recharts'
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { cn } from '@/lib/cn'

export interface Series {
  /** The field in each data row. */
  key: string
  /** The name people read. */
  label: string
}

/** What line, bar and area charts take. Five series at most; fold the rest into "Other" first. */
export interface XyChartProps {
  /** What the chart shows, such as "Orders per month". Read out, and used for the table. */
  label: string
  data: Record<string, string | number>[]
  /** The field along the bottom. */
  x: string
  series: Series[]
  format?: (value: number) => string
  height?: number
  className?: string
}

export const chartColor = (index: number) => `var(--chart-${(index % 5) + 1})`

const compact = /* @__PURE__ */ new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const full = /* @__PURE__ */ new Intl.NumberFormat('en')
export const formatValue = (value: number) => full.format(value)

/** Quiet axes and grid, to spread onto recharts parts. */
export const xAxisProps = {
  tickLine: false,
  axisLine: { stroke: 'var(--border-strong)' },
  tick: { fill: 'var(--muted-foreground)', fontSize: 12 },
  tickMargin: 8,
  minTickGap: 16,
}

export const yAxisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: 'var(--muted-foreground)', fontSize: 12 },
  width: 44,
  tickFormatter: (v: number) => compact.format(v),
}

export const gridProps = { vertical: false, stroke: 'var(--border)' }

interface Entry {
  name?: string | number
  value?: unknown
  color?: string
  payload?: { fill?: string }
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  format = formatValue,
}: {
  active?: boolean
  payload?: readonly Entry[]
  label?: ReactNode
  format?: (value: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div
      data-slot="chart-tooltip"
      className="grid min-w-32 gap-1 rounded-md bg-popover px-3 py-2 text-popover-foreground text-xs shadow-md"
    >
      {label !== undefined && label !== '' && <p className="font-medium">{label}</p>}
      {payload.map((entry) => (
        <p key={String(entry.name)} className="flex items-center gap-2">
          <ChartKey color={entry.color ?? entry.payload?.fill} />
          <span className="text-muted-foreground">{entry.name}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">{format(Number(entry.value))}</span>
        </p>
      ))}
    </div>
  )
}

export function ChartTooltip({
  format,
  cursor = { stroke: 'var(--border-strong)' },
}: {
  format?: (value: number) => string
  cursor?: false | Record<string, string | number>
}) {
  return (
    <Tooltip
      cursor={cursor}
      isAnimationActive={false}
      content={(props) => (
        <ChartTooltipContent
          active={props.active}
          payload={props.payload as readonly Entry[]}
          label={props.label as ReactNode}
          format={format}
        />
      )}
    />
  )
}

function ChartKey({ color }: { color?: string }) {
  return <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: color }} />
}

export function ChartLegend({ items }: { items: { label: string; value?: string }[] }) {
  return (
    <ul data-slot="chart-legend" className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {items.map((item, i) => (
        <li key={item.label} className="flex min-w-0 items-center gap-2">
          <ChartKey color={chartColor(i)} />
          <span className="truncate text-muted-foreground">{item.label}</span>
          {item.value && <span className="font-medium">{item.value}</span>}
        </li>
      ))}
    </ul>
  )
}

export interface ChartContainerProps {
  label: string
  /** The same figures as the picture, for screen readers. The first column names each row. */
  table: { head: string[]; rows: (string | number)[][] }
  legend?: ReactNode
  height?: number
  className?: string
  /** One recharts chart. */
  children: React.ReactElement
}

/** Sizes a recharts chart to its box and adds the legend, the table fallback and the empty state. */
export function ChartContainer({
  label,
  table,
  legend,
  height = 260,
  className,
  children,
}: ChartContainerProps) {
  const empty = table.rows.length === 0
  return (
    <figure
      data-slot="chart"
      aria-label={label}
      className={cn(
        'grid w-full min-w-0 gap-3',
        // Lines that keep shapes apart are drawn in the colour of what the chart lies on.
        '[--surface:var(--background)] in-[.panel]:[--surface:var(--panel)] in-[.bg-popover]:[--surface:var(--popover)]',
        className,
      )}
    >
      {empty ? (
        <div
          style={{ height }}
          className="grid place-items-center rounded-lg border border-border border-dashed"
        >
          <Empty className="py-4">
            <EmptyTitle className="text-base">No data yet</EmptyTitle>
            <EmptyDescription>{label} will be drawn here.</EmptyDescription>
          </Empty>
        </div>
      ) : (
        <>
          {legend}
          <div className="min-w-0 [&_.recharts-surface]:overflow-visible" style={{ height }}>
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height }}>
              {children}
            </ResponsiveContainer>
          </div>
          <table className="sr-only">
            <caption>{label}</caption>
            <thead>
              <tr>
                {table.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </figure>
  )
}

/** The legend and table for a chart with series along an x field. */
export function xyParts({ data, x, series, format = formatValue }: XyChartProps) {
  const five = series.slice(0, 5)
  return {
    series: five,
    legend: five.length > 1 ? <ChartLegend items={five} /> : undefined,
    table: {
      head: [x, ...five.map((s) => s.label)],
      rows: data.map((row) => [
        row[x] ?? '',
        ...five.map((s) => (row[s.key] === undefined ? 'No data' : format(Number(row[s.key])))),
      ]),
    },
  }
}
