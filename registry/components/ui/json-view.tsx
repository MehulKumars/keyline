'use client'

import { CaretRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useMemo, useRef, useState } from 'react'
import { CopyButton } from '@/components/ui/copy-button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/cn'

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

export interface JsonViewProps extends Omit<ComponentProps<'div'>, 'children'> {
  value: Json
  /** Names the data, and starts every copied path: `order.items[0].price`. */
  name?: string
  /** How many levels are open at first. */
  defaultDepth?: number
  /** The search at the top and the path at the bottom. Turn off for a few keys. */
  searchable?: boolean
}

interface Row {
  path: string
  parent: string
  label: string | null
  value: Json
  depth: number
  /** Entries inside, or null for a plain value. */
  size: number | null
  /** The number of this chunk of a long list, for its "show more" row. */
  more?: number
}

const PAGE = 100
const LONG = 160
const isBranch = (value: Json): value is Json[] | { [key: string]: Json } =>
  value !== null && typeof value === 'object'
/** `order.items[0]`, or `order["x-id"]` when the key could not be written after a point. */
export const jsonPath = (parent: string, key: string, inList: boolean) =>
  inList
    ? `${parent}[${key}]`
    : /^[A-Za-z_$][\w$]*$/.test(key)
      ? `${parent}.${key}`
      : `${parent}[${JSON.stringify(key)}]`

/** The start of a folded branch, so a long list can be read without opening each item. */
function preview(value: Json[] | { [key: string]: Json }) {
  const list = Array.isArray(value)
  const shown = Object.entries(value)
    .slice(0, 3)
    .map(([key, item]) => {
      const text = isBranch(item) ? (Array.isArray(item) ? '[…]' : '{…}') : JSON.stringify(item)
      const short = text.length > 24 ? `${text.slice(0, 22)}…` : text
      return list ? short : `${key}: ${short}`
    })
  if (Object.keys(value).length > 3) shown.push('…')
  return list ? `[${shown.join(', ')}]` : `{ ${shown.join(', ')} }`
}

function amount(value: Json, size: number) {
  const word = Array.isArray(value) ? 'item' : 'key'
  return `${size.toLocaleString('en')} ${size === 1 ? word : `${word}s`}`
}

function branches(value: Json, path: string, depth: number, limit: number, into: Set<string>) {
  if (!isBranch(value) || depth >= limit) return into
  into.add(path)
  for (const [key, child] of Object.entries(value)) {
    branches(child, jsonPath(path, key, Array.isArray(value)), depth + 1, limit, into)
  }
  return into
}

/** Paths that contain the words, with everything above them. */
function matches(
  value: Json,
  path: string,
  label: string,
  find: string,
  hits: Set<string>,
  open: Set<string>,
) {
  let found = label.toLowerCase().includes(find)
  if (!isBranch(value)) found ||= String(value).toLowerCase().includes(find)
  if (found) hits.add(path)
  let inside = false
  if (isBranch(value)) {
    for (const [key, child] of Object.entries(value)) {
      if (matches(child, jsonPath(path, key, Array.isArray(value)), key, find, hits, open)) inside = true
    }
    if (inside) open.add(path)
  }
  return found || inside
}

function Value({ value, full, onFull }: { value: Json; full: boolean; onFull: () => void }): ReactNode {
  if (typeof value === 'string') {
    const cut = value.length > LONG && !full
    return (
      <span className="wrap-anywhere whitespace-pre-wrap text-success-text">
        &quot;{cut ? value.slice(0, LONG) : value}
        {cut ? '…' : '"'}
        {cut && (
          <button
            type="button"
            tabIndex={-1}
            className="ml-2 font-sans text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={onFull}
          >
            show all {value.length.toLocaleString('en')} characters
          </button>
        )}
      </span>
    )
  }
  if (value === null) return <span className="text-muted-foreground italic">null</span>
  return (
    <span className={typeof value === 'number' ? 'text-info-text tabular-nums' : 'text-warning-text'}>
      {String(value)}
    </span>
  )
}

/** Data as a tree that folds. Arrow keys move and fold, Enter opens, and the row in use can copy its path. */
export function JsonView({
  value,
  name = 'data',
  defaultDepth = 2,
  searchable = true,
  className,
  ...props
}: JsonViewProps) {
  const tree = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(() => branches(value, name, 0, defaultDepth, new Set()))
  const [pages, setPages] = useState<Record<string, number>>({})
  const [full, setFull] = useState<ReadonlySet<string>>(new Set())
  const [active, setActive] = useState(name)
  const [search, setSearch] = useState('')
  const find = search.trim().toLowerCase()

  const found = useMemo(() => {
    if (!find) return null
    const hits = new Set<string>()
    const above = new Set<string>()
    matches(value, name, name, find, hits, above)
    return { hits, above }
  }, [value, name, find])

  const rows = useMemo(() => {
    const all: Row[] = []
    function add(item: Json, path: string, parent: string, label: string | null, depth: number) {
      const entries = isBranch(item) ? Object.entries(item) : null
      all.push({ path, parent, label, value: item, depth, size: entries?.length ?? null })
      if (!entries || !(open.has(path) || found?.above.has(path))) return
      const limit = (pages[path] ?? 1) * PAGE
      for (const [key, child] of entries.slice(0, limit)) {
        const next = jsonPath(path, key, Array.isArray(item))
        if (found && !found.hits.has(next) && !found.above.has(next) && !found.hits.has(path)) continue
        add(child, next, path, key, depth + 1)
      }
      if (entries.length > limit && !found) {
        all.push({
          path: `${path}#more`,
          parent: path,
          label: null,
          value: null,
          depth: depth + 1,
          size: null,
          more: entries.length - limit,
        })
      }
    }
    add(value, name, '', name, 0)
    return all
  }, [value, name, open, pages, found])

  const current = rows.some((row) => row.path === active) ? active : name

  function toggle(path: string, to = !open.has(path)) {
    setOpen((old) => {
      const next = new Set(old)
      if (to) next.add(path)
      else next.delete(path)
      return next
    })
  }
  function focus(path?: string) {
    if (path === undefined) return
    setActive(path)
    for (const element of tree.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? []) {
      if (element.dataset.path === path) element.focus()
    }
  }
  function press(event: KeyboardEvent, row: Row, i: number) {
    // The copy buttons inside a row keep their own keys.
    if (event.target !== event.currentTarget) return
    const branch = row.size !== null && row.size > 0
    const isOpen = open.has(row.path) || found?.above.has(row.path)
    if (event.key === 'ArrowDown') focus(rows[i + 1]?.path)
    else if (event.key === 'ArrowUp') focus(rows[i - 1]?.path)
    else if (event.key === 'Home') focus(rows[0]?.path)
    else if (event.key === 'End') focus(rows.at(-1)?.path)
    else if (event.key === 'ArrowRight' && branch) isOpen ? focus(rows[i + 1]?.path) : toggle(row.path, true)
    else if (event.key === 'ArrowLeft')
      branch && isOpen ? toggle(row.path, false) : focus(row.parent || undefined)
    else if (event.key === 'Enter' || event.key === ' ') act(row)
    else return
    event.preventDefault()
  }
  function act(row: Row) {
    if (row.more) setPages((old) => ({ ...old, [row.parent]: (old[row.parent] ?? 1) + 1 }))
    else if (row.size !== null) toggle(row.path)
    else setFull((old) => new Set(old).add(row.path))
  }

  return (
    <div
      data-slot="json-view"
      className={cn('w-full min-w-0 overflow-hidden rounded-lg border border-border bg-sunken', className)}
      {...props}
    >
      {searchable && (
        <div className="flex items-center gap-1 border-border border-b p-1.5">
          <InputGroup className="h-control-sm">
            <InputGroupAddon>
              <MagnifyingGlassIcon />
            </InputGroupAddon>
            <InputGroupInput
              aria-label={`Search in ${name}`}
              placeholder="Search keys and values"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {found && (
              <InputGroupAddon role="status" className="text-xs tabular-nums">
                {found.hits.size === 0 ? 'Not found' : `${found.hits.size} found`}
              </InputGroupAddon>
            )}
          </InputGroup>
          <CopyButton value={JSON.stringify(value, null, 2)} label={`Copy all of ${name}`} />
        </div>
      )}
      <div
        ref={tree}
        role="tree"
        aria-label={name}
        className="relative max-h-112 overflow-auto overscroll-contain p-1.5 font-mono text-sm"
      >
        {rows.map((row, i) => {
          const branch = row.size !== null && row.size > 0
          const isOpen = branch && (open.has(row.path) || found?.above.has(row.path) === true)
          const [left, right] = Array.isArray(row.value) ? ['[', ']'] : ['{', '}']
          return (
            <div
              key={row.path}
              role="treeitem"
              data-path={row.path}
              tabIndex={row.path === current ? 0 : -1}
              aria-level={row.depth + 1}
              aria-expanded={branch ? isOpen : undefined}
              aria-selected={row.path === current}
              className={cn(
                'group flex min-h-7 items-start gap-1.5 rounded-sm pr-1 leading-7 -outline-offset-2 hover:bg-accent',
                (branch || row.more) && 'cursor-pointer',
                found?.hits.has(row.path) && 'bg-warning-soft hover:bg-warning-soft',
              )}
              style={{ paddingLeft: `${row.depth * 1.125 + 0.25}rem` }}
              onFocus={() => setActive(row.path)}
              onClick={(event) => {
                if ((event.target as Element).closest('button')) return
                if (branch || row.more) act(row)
              }}
              onKeyDown={(event) => press(event, row, i)}
            >
              <CaretRightIcon
                aria-hidden
                className={cn(
                  'mt-2 size-3 shrink-0 text-muted-foreground transition-[rotate] duration-quick motion-reduce:transition-none',
                  isOpen && 'rotate-90',
                  !branch && 'invisible',
                )}
              />
              {row.more ? (
                <span className="font-sans text-muted-foreground underline underline-offset-4">
                  Show {Math.min(PAGE, row.more)} more of {row.more.toLocaleString('en')}
                </span>
              ) : (
                <>
                  <span className={cn('min-w-0 flex-1', branch && 'truncate')}>
                    <span className="font-medium text-foreground">{row.label}</span>
                    <span className="text-muted-foreground">: </span>
                    {isBranch(row.value) ? (
                      <span className="text-muted-foreground">
                        {isOpen ? left : row.size === 0 ? left + right : preview(row.value)}
                        {(isOpen || (row.size ?? 0) > 3) && (
                          <span className="ml-2 font-sans text-xs">{amount(row.value, row.size ?? 0)}</span>
                        )}
                      </span>
                    ) : (
                      <Value
                        value={row.value}
                        full={full.has(row.path)}
                        onFull={() => setFull((old) => new Set(old).add(row.path))}
                      />
                    )}
                  </span>
                  {/* Only the row in use has its buttons in the page, so Tab stays short. */}
                  <span
                    className={cn(
                      'flex shrink-0 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 group-focus:opacity-100',
                      row.path !== current && 'max-sm:hidden',
                    )}
                  >
                    <CopyButton
                      size="sm"
                      className="h-7 px-1.5"
                      tabIndex={row.path === current ? 0 : -1}
                      value={row.path}
                      label={`Copy the path ${row.path}`}
                      title={`Copy the path ${row.path}`}
                    />
                  </span>
                </>
              )}
            </div>
          )
        })}
      </div>
      {searchable && (
        <p
          className="truncate border-border border-t px-3 py-1.5 font-mono text-muted-foreground text-xs"
          title={current}
        >
          {current.replace(/#more$/, '')}
        </p>
      )}
    </div>
  )
}
