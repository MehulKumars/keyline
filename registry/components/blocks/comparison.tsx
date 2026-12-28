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
  return (
    <section
      data-slot="comparison"
      className={cn('mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-24', className)}
    >
      <h2 className="type-display max-w-[24ch] text-4xl">{title}</h2>
      {intro && <div className="mt-3 max-w-[60ch] text-lg text-muted-foreground">{intro}</div>}
      {/* Runs to the edge on phones, so it is clear that there is more to the side. */}
      <Table containerClassName="mt-10 max-sm:-mx-4 max-sm:w-auto" className="text-base lg:table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="sticky left-0 z-20 w-1/4 max-sm:pl-4">
              <span className="sr-only">What it takes</span>
            </TableHead>
            {columns.map((c, i) => (
              <TableHead
                key={c}
                className={cn(
                  'min-w-44 px-4 py-3 text-base',
                  i === 0 && 'rounded-t-lg border-b-brand-line bg-brand-soft font-semibold text-brand-text',
                )}
              >
                {c}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, n) => (
            <TableRow key={r.label} className="[tbody>&]:hover:*:bg-background">
              <TableHead
                scope="row"
                className="sticky left-0 z-10 min-w-32 whitespace-normal bg-background py-3.5 pr-4 pl-0 align-top font-medium text-foreground max-sm:w-32 max-sm:pl-4 max-sm:text-sm"
              >
                {r.label}
              </TableHead>
              {r.values.map((v, i) => (
                <TableCell
                  key={columns[i]}
                  className={cn(
                    'px-4 py-3.5 align-top',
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
