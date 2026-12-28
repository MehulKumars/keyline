'use client'

import { type ReactNode, useState } from 'react'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export interface ChartCardProps {
  /** What the picture shows, as a sentence with the finding in it: "Refunds fell after the size guide". */
  title: string
  /** What is measured, over which time. */
  description: string
  /** The same numbers. The first column names the row, the others are set to the right. */
  table: { head: string[]; rows: (string | number)[][] }
  /** Only when two or more things are drawn and not named on the picture. */
  legend?: { name: string; color: string }[]
  /** Where the numbers come from and what is left out. */
  source?: ReactNode
  loading?: boolean
  as?: 'h2' | 'h3' | 'h4'
  className?: string
  /** The chart. */
  children: ReactNode
}

/** A chart with the sentence it proves, its legend, and a switch to the plain numbers. */
export function ChartCard({
  title,
  description,
  table,
  legend,
  source,
  loading,
  as,
  className,
  children,
}: ChartCardProps) {
  const [view, setView] = useState<readonly string[]>(['chart'])
  const rows = view[0] === 'table'
  return (
    <Card data-slot="chart-card" aria-busy={loading || undefined} className={cn('@container', className)}>
      <CardHeader>
        <CardTitle as={as} className="text-balance text-lg">
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <ToggleGroup aria-label="Show as" value={view} onValueChange={setView}>
            <ToggleGroupItem value="chart">Chart</ToggleGroupItem>
            <ToggleGroupItem value="table">Table</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      {/* While new numbers load, the old picture stays, only fainter. Nothing jumps. */}
      <CardContent className={cn('grid min-w-0 gap-4', loading && '[&_svg]:opacity-45')}>
        {rows ? (
          <Table>
            <TableHeader>
              <TableRow>
                {table.head.map((h, i) => (
                  <TableHead key={h} className={cn(i > 0 && 'text-right')}>
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rows.map((row, i) => (
                <TableRow key={i}>
                  {row.map((cell, j) => (
                    <TableCell key={j} className={cn(j > 0 && 'text-right tabular-nums')}>
                      {cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <>
            {legend && (
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {legend.map((item) => (
                  <li key={item.name} className="flex items-center gap-2 text-muted-foreground">
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: item.color }} />
                    {item.name}
                  </li>
                ))}
              </ul>
            )}
            {children}
          </>
        )}
      </CardContent>
      {(source || loading) && (
        <p role={loading ? 'status' : undefined} className="px-(--card-x) text-muted-foreground text-sm">
          {loading ? 'Loading new numbers' : source}
        </p>
      )}
    </Card>
  )
}
