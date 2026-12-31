'use client'

import { Menu } from '@base-ui/react/menu'
import {
  ArrowDownIcon,
  ArrowsDownUpIcon,
  ArrowUpIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  ColumnsIcon,
  MagnifyingGlassIcon,
} from '@phosphor-icons/react'
import { type ReactNode, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/cn'
import { menuStyles } from '@/lib/menu-styles'

export interface Column<T> {
  id: string
  header: string
  /** The raw value. Used for sorting and filtering, and shown when there is no `cell`. */
  value: (row: T) => string | number
  cell?: (row: T) => ReactNode
  numeric?: boolean
  sortable?: boolean
  /** Set false to keep the column out of the Columns menu. The first column is always shown. */
  hideable?: boolean
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  getRowId: (row: T) => string
  /** What the table holds, such as "Invoices". Names it for screen readers and the filter. */
  label: string
  loading?: boolean
  pageSize?: number
  /** Turns on row selection. Return the buttons for the selected rows. */
  bulkActions?: (selected: T[], clear: () => void) => ReactNode
  /** Shown when there are no rows at all. A filter with no matches has its own message. */
  empty?: ReactNode
  className?: string
}

type Sort = { id: string; down: boolean } | null

const collator = /* @__PURE__ */ new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  label,
  loading,
  pageSize = 10,
  bulkActions,
  empty,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>(null)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())

  const visible = columns.filter((c, i) => i === 0 || !hidden.has(c.id))
  const selectable = !!bulkActions

  const needle = query.trim().toLowerCase()
  const found = needle
    ? rows.filter((r) => columns.some((c) => String(c.value(r)).toLowerCase().includes(needle)))
    : rows
  const by = sort && columns.find((c) => c.id === sort.id)
  const sorted = by
    ? [...found].sort((a, b) => {
        const x = by.value(a)
        const y = by.value(b)
        const order =
          typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y))
        return sort.down ? -order : order
      })
    : found
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pages - 1)
  const shown = sorted.slice(current * pageSize, (current + 1) * pageSize)

  const picked = rows.filter((r) => selected.has(getRowId(r)))
  const onPage = shown.filter((r) => selected.has(getRowId(r))).length
  const toggle = (ids: string[], on: boolean) => {
    const next = new Set(selected)
    for (const id of ids) on ? next.add(id) : next.delete(id)
    setSelected(next)
  }
  const root = useRef<HTMLDivElement>(null)
  /** The bar with the pressed button goes away, so focus needs somewhere to land. */
  const clear = () => {
    if (root.current?.contains(document.activeElement)) root.current.focus()
    setSelected(new Set())
  }
  const cycle = (id: string) => {
    setPage(0)
    setSort(sort?.id !== id ? { id, down: false } : sort.down ? null : { id, down: true })
  }

  // On a phone the checkbox and first column stay put while the rest scrolls under them.
  const pinBox = 'max-sm:sticky max-sm:left-0 max-sm:z-[11] bg-(--surface)'
  const pinFirst = cn(
    'max-sm:sticky max-sm:z-[11] max-sm:min-w-36 max-sm:max-w-44 max-sm:border-r bg-(--surface)',
    // One pixel less than the checkbox column, so no gap opens between the two.
    selectable ? 'max-sm:left-[calc(--spacing(11)-1px)]' : 'max-sm:left-0',
  )
  const total = visible.length + (selectable ? 1 : 0)

  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="data-table"
      className={cn('grid w-full min-w-0 gap-3 outline-none', className)}
    >
      <div className="flex min-h-control-md flex-wrap items-center gap-2">
        {picked.length > 0 ? (
          <div role="toolbar" aria-label="Selected rows" className="flex flex-1 flex-wrap items-center gap-2">
            <span className="mr-1 font-medium text-sm tabular-nums">{picked.length} selected</span>
            {bulkActions?.(picked, clear)}
            <Button variant="ghost" size="sm" onClick={clear}>
              Clear
            </Button>
          </div>
        ) : (
          <div className="relative min-w-40 max-w-xs flex-1">
            <MagnifyingGlassIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label={`Filter ${label.toLowerCase()}`}
              placeholder="Filter"
              className="pl-9"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
            />
          </div>
        )}
        {columns.slice(1).some((c) => c.hideable !== false) && (
          <Menu.Root>
            <Menu.Trigger render={<Button variant="outline" className="ml-auto" />}>
              <ColumnsIcon /> Columns
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={6} align="end" className="z-50">
                <Menu.Popup className={menuStyles.popup}>
                  {columns.slice(1).map(
                    (c) =>
                      c.hideable !== false && (
                        <Menu.CheckboxItem
                          key={c.id}
                          checked={!hidden.has(c.id)}
                          onCheckedChange={(on) => {
                            const next = new Set(hidden)
                            on ? next.delete(c.id) : next.add(c.id)
                            setHidden(next)
                          }}
                          className={cn(menuStyles.item, menuStyles.checkable)}
                        >
                          <span className={menuStyles.indicator}>
                            <Menu.CheckboxItemIndicator>
                              <CheckIcon weight="bold" />
                            </Menu.CheckboxItemIndicator>
                          </span>
                          {c.header}
                        </Menu.CheckboxItem>
                      ),
                  )}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        )}
      </div>

      <div className="min-w-0 overflow-hidden rounded-lg border border-border">
        <Table aria-label={label} aria-busy={loading || undefined}>
          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead className={cn('w-11 min-w-11', pinBox, 'max-sm:z-20')}>
                  <span className="flex">
                    <Checkbox
                      aria-label="Select all rows on this page"
                      disabled={loading || shown.length === 0}
                      checked={shown.length > 0 && onPage === shown.length}
                      indeterminate={onPage > 0 && onPage < shown.length}
                      onCheckedChange={(on) => toggle(shown.map(getRowId), on)}
                    />
                  </span>
                </TableHead>
              )}
              {visible.map((c, i) => {
                const on = sort?.id === c.id
                const Arrow = !on ? ArrowsDownUpIcon : sort.down ? ArrowDownIcon : ArrowUpIcon
                return (
                  <TableHead
                    key={c.id}
                    numeric={c.numeric}
                    aria-sort={on ? (sort.down ? 'descending' : 'ascending') : undefined}
                    className={cn(i === 0 && pinFirst, i === 0 && 'max-sm:z-20')}
                  >
                    {c.sortable === false ? (
                      c.header
                    ) : (
                      <button
                        type="button"
                        onClick={() => cycle(c.id)}
                        className={cn(
                          'hit-area -mx-1.5 inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 font-medium hover:text-foreground',
                          c.numeric && 'flex-row-reverse',
                          on && 'text-foreground',
                        )}
                      >
                        {c.header}
                        <Arrow aria-hidden className={cn('size-3.5', !on && 'opacity-50')} />
                      </button>
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: Math.min(pageSize, 5) }, (_, r) => (
                  <TableRow key={r}>
                    {selectable && (
                      <TableCell className={pinBox}>
                        <Skeleton className="size-4.5" />
                      </TableCell>
                    )}
                    {visible.map((c, i) => (
                      <TableCell key={c.id} numeric={c.numeric} className={cn(i === 0 && pinFirst)}>
                        <Skeleton
                          shape="text"
                          className={cn('w-20', i === 0 && 'w-32', c.numeric && 'ml-auto w-14')}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : shown.map((row) => {
                  const id = getRowId(row)
                  const on = selected.has(id)
                  return (
                    <TableRow key={id} aria-selected={selectable ? on : undefined}>
                      {selectable && (
                        <TableCell className={pinBox}>
                          <span className="flex">
                            <Checkbox
                              aria-label={`Select ${columns[0]?.value(row) ?? id}`}
                              checked={on}
                              onCheckedChange={(next) => toggle([id], next)}
                            />
                          </span>
                        </TableCell>
                      )}
                      {visible.map((c, i) => (
                        <TableCell
                          key={c.id}
                          numeric={c.numeric}
                          className={cn('whitespace-nowrap', i === 0 && pinFirst, i === 0 && 'font-medium')}
                        >
                          {c.cell ? c.cell(row) : c.value(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  )
                })}
            {!loading && shown.length === 0 && (
              <tr>
                <td colSpan={total}>
                  {/* Stays in view when the table is wider than the screen. */}
                  <div className="sticky left-0 max-w-[calc(100vw-3rem)]">
                    {rows.length === 0 ? (
                      (empty ?? (
                        <Empty>
                          <EmptyTitle>Nothing here yet</EmptyTitle>
                          <EmptyDescription>{label} will be listed here.</EmptyDescription>
                        </Empty>
                      ))
                    ) : (
                      <Empty>
                        <EmptyTitle>No matches for "{query.trim()}"</EmptyTitle>
                        <EmptyActions>
                          <Button variant="outline" size="sm" onClick={() => setQuery('')}>
                            Clear filter
                          </Button>
                        </EmptyActions>
                      </Empty>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground text-sm">
        <p role="status" className="tabular-nums">
          {loading
            ? 'Loading'
            : sorted.length === 0
              ? '0 rows'
              : `${current * pageSize + 1} to ${current * pageSize + shown.length} of ${sorted.length}`}
        </p>
        {pages > 1 && !loading && (
          <nav aria-label="Pages" className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Previous page"
              disabled={current === 0}
              focusableWhenDisabled
              onClick={() => setPage(current - 1)}
            >
              <CaretLeftIcon />
            </Button>
            <span className="px-2 tabular-nums">
              {current + 1} / {pages}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next page"
              disabled={current === pages - 1}
              focusableWhenDisabled
              onClick={() => setPage(current + 1)}
            >
              <CaretRightIcon />
            </Button>
          </nav>
        )}
      </div>
    </div>
  )
}
