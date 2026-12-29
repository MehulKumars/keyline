'use client'

import { CheckIcon, MinusIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/cn'

/** `true` and `false` become a mark with the word Yes or No. Prefer a few words that say how. */
export type CompareValue = string | boolean

export interface ComparisonProps {
  title: string
  intro?: ReactNode
  /** Your product first, then the ways people do it today. */
  columns: string[]
  rows: { label: string; values: CompareValue[] }[]
  /** Where the other way is better. Saying it makes the rest believable. */
  fair?: ReactNode
  className?: string
}

function Value({ value }: { value: CompareValue }) {
  if (typeof value === 'string') return value
  const Icon = value ? CheckIcon : MinusIcon
  return (
    <span className={cn('inline-flex items-center gap-1.5', !value && 'text-muted-foreground')}>
      <Icon aria-hidden weight="bold" className="size-4" />
      {value ? 'Yes' : 'No'}
    </span>
  )
}

export function Comparison({ title, intro, columns, rows, fair, className }: ComparisonProps) {
  // Two columns fit a phone when each row's label sits above them. Three or more scroll instead.
  const pair = columns.length === 2
  // Changing how a table is laid out can lose what it is for screen readers, so it is said again.
  const as = (role: string) => (pair ? { role } : {})
  return (
    <section
      data-slot="comparison"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6', className)}
    >
      <h2 className="type-display max-w-[28ch] text-3xl">{title}</h2>
      {intro && <div className="mt-3 max-w-[60ch] text-lg text-muted-foreground">{intro}</div>}
      {/* A table that scrolls runs to the edge on phones, so it is clear that there is more. */}
      <Table
        {...as('table')}
        containerClassName={cn('mt-8', !pair && 'max-sm:-mx-4 max-sm:w-auto')}
        className={cn('text-base lg:table-fixed', pair && 'max-sm:block')}
      >
        <TableHeader {...as('rowgroup')} className={cn(pair && 'max-sm:block')}>
          <TableRow {...as('row')} className={cn(pair && 'max-sm:grid max-sm:grid-cols-2')}>
            <TableHead className={cn('sticky left-0 z-20 w-1/4 max-sm:pl-4', pair && 'max-sm:hidden')}>
              <span className="sr-only">What it takes</span>
            </TableHead>
            {columns.map((c, i) => (
              <TableHead
                key={c}
                {...as('columnheader')}
                className={cn(
                  'min-w-44 px-4 py-3 text-base',
                  pair && 'max-sm:h-auto max-sm:min-w-0 max-sm:whitespace-normal max-sm:px-3 max-sm:text-sm',
                  i === 0 && 'rounded-t-lg border-b-brand-line bg-brand-soft font-semibold text-brand-text',
                )}
              >
                {c}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody {...as('rowgroup')} className={cn(pair && 'max-sm:block')}>
          {rows.map((r, n) => (
            <TableRow
              key={r.label}
              {...as('row')}
              className={cn('[tbody>&]:hover:*:bg-background', pair && 'max-sm:grid max-sm:grid-cols-2')}
            >
              <TableHead
                scope="row"
                {...as('rowheader')}
                className={cn(
                  'sticky left-0 z-10 min-w-32 whitespace-normal bg-background py-3.5 pr-4 pl-0 align-top font-medium text-foreground max-sm:text-sm',
                  pair
                    ? 'max-sm:static max-sm:col-span-2 max-sm:h-auto max-sm:border-b-0 max-sm:pt-5 max-sm:pb-2'
                    : 'max-sm:w-32 max-sm:pl-4',
                )}
              >
                {r.label}
              </TableHead>
              {r.values.map((v, i) => (
                <TableCell
                  key={columns[i]}
                  {...as('cell')}
                  className={cn(
                    'px-4 py-3.5 align-top',
                    pair && 'max-sm:h-auto max-sm:px-3 max-sm:py-2.5 max-sm:text-sm',
                    i === 0
                      ? 'border-b-brand-line bg-brand-soft [tbody>tr:hover>&]:bg-brand-soft'
                      : 'text-muted-foreground',
                    i === 0 && n === rows.length - 1 && 'rounded-b-lg',
                  )}
                >
                  <Value value={v} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {fair && <div className="mt-6 max-w-[60ch] text-muted-foreground">{fair}</div>}
    </section>
  )
}
