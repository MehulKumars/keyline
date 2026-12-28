'use client'

import {
  ArrowsDownUpIcon,
  BookmarkSimpleIcon,
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  XIcon,
} from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/cn'

export interface FilterField {
  id: string
  label: string
  options: { value: string; label: string }[]
}

export interface FilterValue {
  query: string
  /** Chosen options per field. Several options of one field mean "any of these". */
  filters: Record<string, string[]>
  sort: string
}

export interface SavedView {
  id: string
  name: string
  value: FilterValue
}

export interface FilterBarProps {
  fields: FilterField[]
  sorts: { value: string; label: string }[]
  value: FilterValue
  onValueChange: (value: FilterValue) => void
  views?: SavedView[]
  /** Turns on "Save view", shown when the filters match no saved view. */
  onSaveView?: (name: string, value: FilterValue) => void
  /** How many are left, such as "14 jobs". Read out when it changes. */
  count?: ReactNode
  searchLabel?: string
  className?: string
}

const key = (v: FilterValue) =>
  JSON.stringify([
    v.query.trim(),
    v.sort,
    Object.entries(v.filters)
      .filter(([, on]) => on.length)
      .map(([id, on]) => [id, [...on].sort()])
      .sort(),
  ])

/** The rows that pass, in the chosen order. For lists that are already in the browser. */
export function filterRows<T>(
  rows: readonly T[],
  value: FilterValue,
  read: {
    text: (row: T) => string
    field: (row: T, id: string) => string
    sort: Record<string, (a: T, b: T) => number>
  },
) {
  const words = value.query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = rows.filter(
    (row) =>
      Object.entries(value.filters).every(([id, on]) => !on.length || on.includes(read.field(row, id))) &&
      words.every((word) => read.text(row).toLowerCase().includes(word)),
  )
  const order = read.sort[value.sort]
  return order ? found.sort(order) : found
}

/** Search, filters, order and saved views for one list. Holds no data: it only describes what to show. */
export function FilterBar({
  fields,
  sorts,
  value,
  onValueChange,
  views = [],
  onSaveView,
  count,
  searchLabel = 'Search',
  className,
}: FilterBarProps) {
  const [naming, setNaming] = useState(false)
  const search = useRef<HTMLInputElement>(null)

  // The / key goes to the search from anywhere on the page, except while typing.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey)
        return
      const at = event.target as HTMLElement
      if (at.isContentEditable || at.closest?.('input, textarea, select, [role=dialog]')) return
      event.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const set = (part: Partial<FilterValue>) => onValueChange({ ...value, ...part })
  const pick = (id: string, on: string[]) => {
    const { [id]: _old, ...rest } = value.filters
    set({ filters: on.length ? { ...rest, [id]: on } : rest })
  }
  const toggle = (id: string, option: string, on: boolean) => {
    const now = value.filters[id] ?? []
    pick(id, on ? [...now, option] : now.filter((o) => o !== option))
  }
  const active = fields.filter((f) => value.filters[f.id]?.length)
  const now = key(value)
  const view = views.find((v) => key(v.value) === now)
  const options = (field: FilterField) =>
    field.options.map((o) => (
      <DropdownMenuCheckboxItem
        key={o.value}
        closeOnClick={false}
        checked={value.filters[field.id]?.includes(o.value) ?? false}
        onCheckedChange={(on) => toggle(field.id, o.value, on)}
      >
        {o.label}
      </DropdownMenuCheckboxItem>
    ))

  return (
    <div data-slot="filter-bar" className={cn('grid w-full min-w-0 gap-3', className)}>
      {(views.length > 0 || onSaveView) && (
        <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto px-1">
          {views.map((v) => (
            <Button
              key={v.id}
              size="sm"
              variant="ghost"
              aria-pressed={v === view}
              onClick={() => onValueChange(v.value)}
              className={cn(
                'text-muted-foreground hover:text-foreground',
                v === view && 'bg-secondary text-foreground hover:bg-secondary',
              )}
            >
              {v.name}
            </Button>
          ))}
          {onSaveView && !view && (
            <Popover open={naming} onOpenChange={setNaming}>
              <PopoverTrigger render={<Button size="sm" variant="ghost" className="text-brand-text" />}>
                <BookmarkSimpleIcon /> Save view
              </PopoverTrigger>
              <PopoverContent align="start">
                <Form
                  className="gap-3"
                  onFormSubmit={({ name }) => {
                    onSaveView(String(name).trim(), value)
                    setNaming(false)
                  }}
                >
                  <Field name="name">
                    <FieldLabel>Name of this view</FieldLabel>
                    <Input required autoComplete="off" />
                  </Field>
                  <Button type="submit" size="sm" className="justify-self-start">
                    Save view
                  </Button>
                </Form>
              </PopoverContent>
            </Popover>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="h-control-sm min-w-44 flex-1 sm:max-w-64">
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            ref={search}
            aria-label={searchLabel}
            aria-keyshortcuts="/"
            placeholder={searchLabel}
            value={value.query}
            onValueChange={(query) => set({ query })}
            onKeyDown={(event) => event.key === 'Escape' && !value.query && event.currentTarget.blur()}
          />
          {!value.query && (
            <InputGroupAddon className="last:pr-1.5 max-sm:hidden pointer-coarse:hidden">
              <Kbd>/</Kbd>
            </InputGroupAddon>
          )}
        </InputGroup>

        {fields.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button size="sm" variant="outline" />}>
              <FunnelSimpleIcon /> Filter
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {fields.map((field) => (
                <DropdownMenuSub key={field.id}>
                  <DropdownMenuSubTrigger>{field.label}</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>{options(field)}</DropdownMenuSubContent>
                </DropdownMenuSub>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {active.map((field) => {
          const names = field.options
            .filter((o) => value.filters[field.id]?.includes(o.value))
            .map((o) => o.label)
          const text = names.length > 2 ? `${names.length} chosen` : names.join(' or ')
          return (
            <span
              key={field.id}
              className="flex h-control-sm min-w-0 max-w-full items-center rounded-sm bg-brand-soft text-brand-text text-sm"
            >
              <DropdownMenu>
                <DropdownMenuTrigger className="flex h-full min-w-0 cursor-pointer items-center gap-1 rounded-l-sm pr-1.5 pl-2.5 hover:bg-brand-soft-hover data-popup-open:bg-brand-soft-hover">
                  <span className="shrink-0">{field.label}:</span>
                  <span className="truncate font-medium">{text}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent>{options(field)}</DropdownMenuContent>
              </DropdownMenu>
              {/* design-ok: one half of a chip, as tall as the chip */}
              <button
                type="button"
                aria-label={`Remove filter ${field.label}`}
                onClick={() => pick(field.id, [])}
                className="hit-area grid h-full w-7 shrink-0 place-items-center rounded-r-sm hover:bg-brand-soft-hover"
              >
                <XIcon weight="bold" className="size-3" />
              </button>
            </span>
          )
        })}
        {active.length > 1 && (
          <Button size="sm" variant="ghost" onClick={() => set({ filters: {} })}>
            Clear all
          </Button>
        )}

        <div className="ml-auto flex items-center gap-3">
          {count !== undefined && (
            <span role="status" className="text-muted-foreground text-sm tabular-nums">
              {count}
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button size="sm" variant="ghost" />}>
              <ArrowsDownUpIcon />
              <span className="sr-only">Sort by </span>
              {sorts.find((s) => s.value === value.sort)?.label ?? 'Sort'}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={value.sort} onValueChange={(sort) => set({ sort })}>
                {sorts.map((s) => (
                  <DropdownMenuRadioItem key={s.value} value={s.value} closeOnClick>
                    {s.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
