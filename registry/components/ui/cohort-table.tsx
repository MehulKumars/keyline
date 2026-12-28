'use client'

import { type KeyboardEvent, useState } from 'react'
import { ChartFigure, clamp, plainNumber } from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface Cohort {
  /** When they joined: "March 2026". */
  name: string
  /** How many started. */
  size: number
  /** How many were still there in each period, the first period first. Later cohorts have fewer. */
  kept: number[]
}

export interface CohortTableProps {
  label: string
  cohorts: Cohort[]
  /** What one column is: "Month", "Week". */
  period: string
  /** Who is counted, in the plural: "customers". */
  unit: string
  className?: string
}

/* One hue, faint to strong. It stops at half strength so the numbers read in the normal text colour. */
const LEVEL = ['bg-chart-1/6', 'bg-chart-1/14', 'bg-chart-1/24', 'bg-chart-1/36', 'bg-chart-1/50']
const EDGES = ['Under 20%', '20%', '40%', '60%', '80% and up']

/** Who came back, by when they joined. Reads across for one group and down for one age. */
export function CohortTable({ label, cohorts, period, unit, className }: CohortTableProps) {
  const [at, setAt] = useState<{ row: number; col: number } | null>(null)
  const [stop, setStop] = useState({ row: 0, col: 0 })
  const columns = Math.max(0, ...cohorts.map((c) => c.kept.length))
  const cohort = at ? cohorts[at.row] : undefined
  const count = at ? cohort?.kept[at.col] : undefined
  const move = (e: KeyboardEvent<HTMLTableElement>) => {
    const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]
    let { row, col } = stop
    if (step) {
      row = clamp(row + (step[0] as number), 0, cohorts.length - 1)
      col += step[1] as number
    } else if (e.key === 'Home') col = 0
    else if (e.key === 'End') col = columns
    else return
    e.preventDefault()
    col = clamp(col, 0, Math.max(0, (cohorts[row]?.kept.length ?? 1) - 1))
    setStop({ row, col })
    e.currentTarget.querySelector<HTMLElement>(`[data-cell="${row}-${col}"]`)?.focus()
  }

  return (
    <ChartFigure data-slot="cohort-table" label={label} empty={!columns} className={className}>
      <div className="relative overflow-x-auto p-0.5">
        <table
          // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: arrow keys move from cell to cell
          role="grid"
          aria-label={label}
          className="w-full border-separate border-spacing-0.5 text-sm tabular-nums"
          onKeyDown={move}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
        >
          <thead>
            <tr className="text-muted-foreground text-xs">
              <th scope="col" className="sticky left-0 z-1 bg-background py-1.5 pr-3 text-left font-normal">
                Joined
              </th>
              <th scope="col" className="py-1.5 pr-3 text-right font-normal">
                {unit[0]?.toUpperCase()}
                {unit.slice(1)}
              </th>
              {Array.from({ length: columns }, (_, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(
                    'min-w-13 py-1.5 text-center font-normal',
                    at?.col === i && 'text-foreground',
                  )}
                >
                  <span className={i ? 'sr-only' : undefined}>{period} </span>
                  {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c, row) => (
              <tr key={c.name}>
                <th
                  scope="row"
                  className={cn(
                    'sticky left-0 z-1 whitespace-nowrap bg-background pr-3 text-left font-normal',
                    at?.row === row && 'font-medium',
                  )}
                >
                  {c.name}
                </th>
                <td className="pr-3 text-right text-muted-foreground">{plainNumber(c.size)}</td>
                {Array.from({ length: columns }, (_, col) => {
                  const kept = c.kept[col]
                  if (kept === undefined) return <td key={col} aria-label="Not yet" />
                  const share = c.size ? kept / c.size : 0
                  return (
                    <td
                      key={col}
                      data-cell={`${row}-${col}`}
                      tabIndex={stop.row === row && stop.col === col ? 0 : -1}
                      onFocus={() => {
                        setStop({ row, col })
                        setAt({ row, col })
                      }}
                      onPointerEnter={() => setAt({ row, col })}
                      className={cn(
                        'h-9 rounded-xs text-center outline-offset-0',
                        LEVEL[clamp(Math.floor(share * 5), 0, 4)],
                        at?.row === row && at.col === col && 'outline-2 outline-foreground',
                      )}
                    >
                      {Math.round(share * 100)}%
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-muted-foreground text-sm">
        <span className="tabular-nums" aria-live="polite">
          {cohort && at && count !== undefined ? (
            <>
              <span className="font-medium text-foreground">
                {plainNumber(count)} of {plainNumber(cohort.size)}
              </span>{' '}
              from {cohort.name} were there in {period.toLowerCase()} {at.col + 1}
            </>
          ) : (
            `Share of ${unit} still there`
          )}
        </span>
        <span aria-hidden className="flex items-center gap-1 text-xs">
          <span className="mr-1">0%</span>
          {LEVEL.map((c, i) => (
            <span key={c} title={EDGES[i]} className={cn('h-3 w-5 rounded-xs', c)} />
          ))}
          <span className="ml-1">100%</span>
        </span>
      </figcaption>
    </ChartFigure>
  )
}
