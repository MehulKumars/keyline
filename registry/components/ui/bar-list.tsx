'use client'

import { useState } from 'react'
import { ChartFigure, ChartPlot, plainNumber } from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface BarListItem {
  name: string
  value: number
  /** Makes the row a link, for example to the page it counts. */
  href?: string
}

export interface BarListProps {
  /** What is ranked, such as "Visits by source". */
  label: string
  items: BarListItem[]
  /** What one unit is, in the plural: "visits", "orders". */
  unit: string
  /** Rows to show. The rest is added up in one quiet row at the end. */
  limit?: number
  format?: (value: number) => string
  className?: string
}

const percent = (share: number) => (share > 0 && share < 0.01 ? 'under 1%' : `${Math.round(share * 100)}%`)

/** Names ranked by an amount, longest bar first. The line below gives each row its share. */
export function BarList({ label, items, unit, limit, format = plainNumber, className }: BarListProps) {
  const [at, setAt] = useState<number | null>(null)
  const sorted = [...items].sort((a, b) => b.value - a.value)
  const cut = limit && sorted.length > limit + 1 ? limit : sorted.length
  const rest = sorted.slice(cut)
  const rows: (BarListItem & { rest?: boolean })[] = sorted.slice(0, cut)
  if (rest.length)
    rows.push({ name: `${rest.length} others`, value: rest.reduce((n, i) => n + i.value, 0), rest: true })
  const total = items.reduce((n, i) => n + i.value, 0)
  const peak = Math.max(...rows.map((r) => r.value), 0) || 1
  const share = (i: number) => percent((rows[i]?.value ?? 0) / (total || 1))
  const linked = rows.some((r) => r.href)

  const list = rows.map((row, i) => {
    const Row = row.href ? 'a' : 'div'
    return (
      <Row
        key={row.name}
        {...(row.href && { href: row.href, onFocus: () => setAt(i), onBlur: () => setAt(null) })}
        onPointerEnter={() => setAt(i)}
        className={cn(
          'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 rounded-sm py-2 text-sm @lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] @lg:py-1.5',
          row.href && at === i && 'underline decoration-border-strong underline-offset-4',
        )}
      >
        <span className={cn('truncate', row.rest && 'text-muted-foreground')} title={row.name}>
          {row.name}
        </span>
        <span className="min-w-14 text-right font-medium tabular-nums @lg:order-last">
          {format(row.value)}
        </span>
        <span className="col-span-2 block h-2 @lg:col-span-1 @lg:h-4">
          <span
            className={cn(
              'block h-full min-w-0.5 rounded-r-sm',
              row.rest ? 'bg-muted-foreground/40' : 'bg-chart-1',
              at === i && 'outline-2 outline-foreground outline-offset-1',
            )}
            style={{ width: `${(row.value / peak) * 100}%` }}
          />
        </span>
      </Row>
    )
  })

  return (
    <ChartFigure
      data-slot="bar-list"
      label={label}
      empty={!items.length}
      className={className}
      table={
        linked
          ? undefined
          : { head: ['Name', unit, 'Share'], rows: rows.map((r, i) => [r.name, format(r.value), share(i)]) }
      }
    >
      {linked ? (
        <div onPointerLeave={() => setAt(null)}>{list}</div>
      ) : (
        <ChartPlot
          label={label}
          count={rows.length}
          at={at}
          onAt={setAt}
          say={(i) => `${rows[i]?.name}: ${format(rows[i]?.value ?? 0)} ${unit}, ${share(i)}`}
        >
          {list}
        </ChartPlot>
      )}
      <figcaption className="mt-3 border-border border-t pt-3 text-muted-foreground text-sm tabular-nums">
        {at === null ? (
          `${format(total)} ${unit} in total`
        ) : (
          <>
            <span className="font-medium text-foreground">{share(at)}</span> of {format(total)} {unit}
          </>
        )}
      </figcaption>
    </ChartFigure>
  )
}
