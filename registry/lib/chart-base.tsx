'use client'

import type { ComponentProps, PointerEvent, ReactNode } from 'react'
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { cn } from '@/lib/cn'

/* What the charts drawn without a library share: the frame, the reading position, axes and the readout. */

const full = /* @__PURE__ */ new Intl.NumberFormat('en')
export const plainNumber = (value: number) => full.format(value)
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

export interface ChartTableData {
  head: string[]
  rows: (string | number)[][]
}

/** The figure around a drawing: its name, the same numbers as a table for screen readers, and the empty state. */
export function ChartFigure({
  label,
  table,
  empty,
  className,
  children,
  ...props
}: Omit<ComponentProps<'figure'>, 'aria-label'> & {
  label: string
  table?: ChartTableData
  /** Set when there is nothing to draw. */
  empty?: boolean
}) {
  return (
    <figure aria-label={label} className={cn('@container relative w-full min-w-0', className)} {...props}>
      {empty ? (
        <div className="grid min-h-40 place-items-center rounded-lg border border-border border-dashed">
          <Empty className="py-6">
            <EmptyTitle as="div" className="text-base">
              No data yet
            </EmptyTitle>
            <EmptyDescription>{label} will be drawn here.</EmptyDescription>
          </Empty>
        </div>
      ) : (
        <>
          {children}
          {table && (
            // A table ignores a width smaller than its words, so the hiding is done by a box around it.
            <div className="sr-only">
              <table>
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
            </div>
          )}
        </>
      )}
    </figure>
  )
}

export interface ChartPlotProps extends Omit<ComponentProps<'div'>, 'role'> {
  label: string
  /** How many marks can be read. */
  count: number
  /** The mark being read, or null. */
  at: number | null
  onAt: (at: number | null) => void
  /** The words for a mark. Read out while moving with the arrow keys. */
  say: (index: number) => string
  /** Where reading starts on focus. */
  start?: number
}

/**
 * One tab stop for a whole drawing. Arrow keys step through the marks, Home and End jump, Escape lets go.
 * It is a slider to a screen reader, because that is what a reading position on a chart is.
 */
export function ChartPlot({
  label,
  count,
  at,
  onAt,
  say,
  start = 0,
  className,
  onKeyDown,
  ...props
}: ChartPlotProps) {
  const last = Math.max(0, count - 1)
  const now = clamp(at ?? start, 0, last)
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={last + 1}
      aria-valuenow={now + 1}
      aria-valuetext={count ? say(now) : undefined}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && at === null && onAt(now)}
      onBlur={() => onAt(null)}
      // A finger leaves as soon as it lifts, and the reading should stay.
      onPointerLeave={(e) => e.pointerType !== 'touch' && onAt(null)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
        const next = {
          ArrowRight: now + 1,
          ArrowDown: now + 1,
          ArrowLeft: now - 1,
          ArrowUp: now - 1,
          Home: 0,
          End: last,
        }[e.key]
        if (next !== undefined) {
          e.preventDefault()
          onAt(at === null ? now : clamp(next, 0, last))
        } else if (e.key === 'Escape' && at !== null) onAt(null)
      }}
      className={cn('relative touch-pan-y rounded-sm outline-offset-4', className)}
      {...props}
    />
  )
}

/** Where the pointer is inside the element, from 0 to 1 on both sides. */
export function pointerShare(e: PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect()
  return {
    x: clamp((e.clientX - box.left) / (box.width || 1), 0, 1),
    y: clamp((e.clientY - box.top) / (box.height || 1), 0, 1),
    width: box.width,
    height: box.height,
  }
}

/** Round numbers that cover low to high, about `count` of them. */
export function niceTicks(low: number, high: number, count = 4) {
  const span = high - low || Math.abs(high) || 1
  const rough = span / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = power * ([1, 2, 2.5, 5, 10].find((m) => m * power >= rough) ?? 10)
  const first = Math.floor(low / step)
  const last = Math.max(first + 1, Math.ceil(high / step))
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}

export interface Tick {
  /** Percent from the left or from the top. */
  at: number
  text: string
}

/** Hairlines and quiet numbers around a plot. Children are placed in percent of the plot. */
export function ChartAxes({
  xTicks,
  yTicks,
  height,
  className,
  children,
}: {
  xTicks: Tick[]
  yTicks: Tick[]
  height: number
  className?: string
  children: ReactNode
}) {
  return (
    <div aria-hidden className={cn('relative mt-2 mb-7 ml-11', className)} style={{ height }}>
      {yTicks.map((t, i) => (
        <div
          key={t.text}
          className={cn('absolute inset-x-0 border-t', i === 0 ? 'border-border-strong' : 'border-border')}
          style={{ top: `${t.at}%` }}
        >
          <span className="-translate-y-1/2 absolute top-0 right-full mr-2 whitespace-nowrap text-muted-foreground text-xs tabular-nums">
            {t.text}
          </span>
        </div>
      ))}
      <div className="@container absolute inset-x-0 top-full">
        {xTicks.map((t, i) => (
          <span
            key={`${t.at}${t.text}`}
            className={cn(
              'absolute mt-2 whitespace-nowrap text-muted-foreground text-xs tabular-nums',
              // Five or more words do not fit under a chart on a phone, so every second one steps aside.
              xTicks.length > 4 && i % 2 === 1 && '@max-xs:hidden',
            )}
            style={{ left: `${t.at}%`, transform: `translateX(${-t.at}%)` }}
          >
            {t.text}
          </span>
        ))}
      </div>
      {children}
    </div>
  )
}

/** The floating reading. It slides against its own width, so it never leaves the plot on either side. */
export function ChartReadout({
  x,
  y,
  title,
  rows,
  note,
}: {
  x: number
  /** Percent from the top of the mark. The box sits above it, or below when there is no room. */
  y: number
  title: string
  rows: { name: string; value: string; color?: string }[]
  note?: string
}) {
  const below = y < 45
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 grid w-max max-w-60 gap-1 rounded-md bg-popover px-3 py-2 text-popover-foreground text-xs shadow-md"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(${-x}%, ${below ? '0.875rem' : 'calc(-100% - 0.875rem)'})`,
      }}
    >
      <p className="wrap-break-word font-medium">{title}</p>
      {rows.map((row) => (
        <p key={row.name} className="flex items-center gap-2">
          {row.color && (
            <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: row.color }} />
          )}
          <span className="text-muted-foreground">{row.name}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">{row.value}</span>
        </p>
      ))}
      {note && <p className="text-muted-foreground">{note}</p>}
    </div>
  )
}

/** A dot with a ring of the page around it, so it stays readable on top of a line. */
export function ChartDot({
  x,
  y,
  className,
  color,
}: {
  x: number
  y: number
  className?: string
  color?: string
}) {
  return (
    <span
      className={cn(
        '-translate-1/2 pointer-events-none absolute size-2.5 rounded-full ring-2 ring-background',
        className,
      )}
      style={{ left: `${x}%`, top: `${y}%`, background: color }}
    />
  )
}

/** A path through points given in percent. Undefined points leave a gap. */
export const linePath = (points: ([number, number] | undefined)[]) =>
  points.map((p, i) => (p ? `${i && points[i - 1] ? 'L' : 'M'}${p[0]} ${p[1]}` : '')).join('')
