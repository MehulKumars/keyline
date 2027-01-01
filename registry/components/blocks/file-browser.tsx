'use client'

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  FileCodeIcon,
  FileIcon,
  FileImageIcon,
  FilePdfIcon,
  FolderIcon,
  ListIcon,
  SquaresFourIcon,
} from '@phosphor-icons/react'
import { type KeyboardEvent, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

const ICON = {
  folder: FolderIcon,
  image: FileImageIcon,
  pdf: FilePdfIcon,
  code: FileCodeIcon,
  file: FileIcon,
}

export interface BrowserFile {
  id: string
  name: string
  kind: keyof typeof ICON
  /** As shown: "2.4 MB", or "12 items" for a folder. */
  size: string
  bytes?: number
  /** As shown: "Yesterday". */
  changed: string
  changedAt?: number
  /** A picture of it for the grid. */
  preview?: ReactNode
}

export interface FileBrowserProps {
  /** From the top folder to this one. */
  path: { label: string; href: string }[]
  files: BrowserFile[]
  onOpen: (file: BrowserFile) => void
  /** Called with the position in `path`. */
  onPath: (index: number) => void
  /** Buttons for the chosen files, shown in place of the path. */
  actions?: (chosen: BrowserFile[], clear: () => void) => ReactNode
  /** Right of the view switch, such as an upload button. */
  toolbar?: ReactNode
  defaultView?: 'list' | 'grid'
  empty?: ReactNode
  loading?: boolean
  className?: string
}

type SortBy = 'name' | 'changed' | 'size'
const collator = /* @__PURE__ */ new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

/**
 * Files in a folder. Click chooses, double click or Enter opens, Ctrl and Shift choose several,
 * arrow keys move. On touch a tap opens and the round mark chooses.
 */
export function FileBrowser({
  path,
  files,
  onOpen,
  onPath,
  actions,
  toolbar,
  defaultView = 'list',
  empty,
  loading,
  className,
}: FileBrowserProps) {
  const [view, setView] = useState(defaultView)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const [sort, setSort] = useState<{ by: SortBy; down: boolean }>({ by: 'name', down: false })
  const [at, setAt] = useState(0)
  const anchor = useRef(0)
  const list = useRef<HTMLDivElement>(null)
  const entered = useRef<BrowserFile[] | null>(null)

  // The row that had the focus is gone after a folder was opened with Enter.
  useEffect(() => {
    if (!entered.current || entered.current === files || loading) return
    entered.current = null
    list.current?.querySelector<HTMLElement>('[role=option]')?.focus()
  }, [files, loading])

  const sorted = [...files].sort((a, b) => {
    // Folders stay on top, whatever the order.
    const folders = Number(b.kind === 'folder') - Number(a.kind === 'folder')
    const order =
      sort.by === 'name'
        ? collator.compare(a.name, b.name)
        : sort.by === 'size'
          ? (a.bytes ?? 0) - (b.bytes ?? 0)
          : (a.changedAt ?? 0) - (b.changedAt ?? 0)
    return folders || (sort.down ? -order : order)
  })
  const picked = sorted.filter((f) => chosen.has(f.id))
  const clear = () => setChosen(new Set())
  const flip = (id: string) => {
    const next = new Set(chosen)
    if (!next.delete(id)) next.add(id)
    setChosen(next)
  }
  const range = (to: number) => {
    const [a, b] = [Math.min(anchor.current, to), Math.max(anchor.current, to)]
    setChosen(new Set(sorted.slice(a, b + 1).map((f) => f.id)))
  }

  function click(event: MouseEvent, index: number) {
    const file = sorted[index]
    if (!file) return
    setAt(index)
    if (event.shiftKey) return range(index)
    anchor.current = index
    if (event.metaKey || event.ctrlKey || (event.target as HTMLElement).closest('[data-mark]')) flip(file.id)
    else if (window.matchMedia('(pointer: coarse)').matches) onOpen(file)
    else setChosen(new Set([file.id]))
  }

  function keys(event: KeyboardEvent) {
    const file = sorted[at]
    const across =
      view === 'grid' && list.current
        ? getComputedStyle(list.current).gridTemplateColumns.split(' ').length
        : 1
    const step = {
      ArrowDown: across,
      ArrowUp: -across,
      ArrowRight: view === 'grid' ? 1 : 0,
      ArrowLeft: view === 'grid' ? -1 : 0,
      Home: -at,
      End: sorted.length - 1 - at,
    }[event.key]
    if (step !== undefined) {
      event.preventDefault()
      const to = at + step
      const next = sorted[to]
      if (!next) return
      setAt(to)
      if (event.shiftKey) range(to)
      else {
        anchor.current = to
        if (!event.ctrlKey && !event.metaKey) setChosen(new Set([next.id]))
      }
      list.current?.querySelectorAll<HTMLElement>('[role=option]')[to]?.focus()
    } else if (event.key === 'Enter' && file) {
      event.preventDefault()
      if (file.kind === 'folder') entered.current = files
      onOpen(file)
    } else if (event.key === ' ' && file) {
      event.preventDefault()
      flip(file.id)
    } else if (event.key === 'Escape') clear()
    else if (event.key === 'a' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      setChosen(new Set(sorted.map((f) => f.id)))
    }
  }

  const option = (file: BrowserFile, i: number) => ({
    role: 'option',
    'aria-selected': chosen.has(file.id),
    'aria-label': `${file.name}, ${file.size}, changed ${file.changed}`,
    tabIndex: i === Math.min(at, sorted.length - 1) ? 0 : -1,
    onClick: (event: MouseEvent) => click(event, i),
    onDoubleClick: () => onOpen(file),
    onFocus: () => setAt(i),
  })
  const mark = (on: boolean) => (
    <span
      data-mark
      aria-hidden
      className={cn(
        'hit-area-small grid size-4.5 shrink-0 place-items-center rounded-full border',
        on
          ? 'border-brand bg-brand text-brand-foreground'
          : 'border-input bg-background opacity-0 group-hover/file:opacity-100 pointer-coarse:opacity-100',
      )}
    >
      {on && <CheckIcon weight="bold" className="size-3" />}
    </span>
  )
  const heading = (by: SortBy, label: string, extra?: string) => {
    const on = sort.by === by
    const Arrow = sort.down ? ArrowDownIcon : ArrowUpIcon
    return (
      // design-ok: a column heading that sorts
      <button
        type="button"
        aria-label={`Sort by ${label.toLowerCase()}`}
        aria-pressed={on}
        onClick={() => setSort({ by, down: on && !sort.down })}
        className={cn('hit-area flex items-center gap-1 rounded-xs hover:text-foreground', extra)}
      >
        {label}
        {on && <Arrow aria-hidden weight="bold" className="size-3" />}
      </button>
    )
  }
  const columns =
    'grid grid-cols-[1.125rem_1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 px-2 @xl:grid-cols-[1.125rem_1.25rem_minmax(0,1fr)_8rem_5.5rem]'

  return (
    <div data-slot="file-browser" className={cn('@container flex w-full min-w-0 flex-col', className)}>
      <div className="flex min-h-12 flex-wrap items-center gap-2 pb-2">
        {picked.length > 0 && actions ? (
          <div
            role="toolbar"
            aria-label="Chosen files"
            className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
          >
            <span className="mr-1 font-medium text-sm tabular-nums">{picked.length} chosen</span>
            {actions(picked, clear)}
            <Button size="sm" variant="ghost" onClick={clear}>
              Clear
            </Button>
          </div>
        ) : (
          <Breadcrumb
            items={path}
            className="min-w-0 flex-1"
            onClick={(event) => {
              const link = (event.target as HTMLElement).closest('a')
              const index = path.findIndex((p) => p.href === link?.getAttribute('href'))
              if (index < 0 || event.metaKey || event.ctrlKey) return
              event.preventDefault()
              clear()
              onPath(index)
            }}
          />
        )}
        <ToggleGroup
          aria-label="View"
          value={[view]}
          onValueChange={([next]) => setView(next as 'list')}
          className="h-control-sm"
        >
          <ToggleGroupItem value="list" aria-label="List" className="px-2">
            <ListIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="grid" aria-label="Grid" className="px-2">
            <SquaresFourIcon />
          </ToggleGroupItem>
        </ToggleGroup>
        {toolbar}
      </div>

      {view === 'list' && (loading || sorted.length > 0) && (
        <div className={cn(columns, 'h-8 border-b text-muted-foreground text-xs')}>
          <span />
          <span />
          {heading('name', 'Name')}
          {heading('changed', 'Changed', 'hidden @xl:flex')}
          {heading('size', 'Size', 'justify-self-end')}
        </div>
      )}

      {loading ? (
        <div aria-busy="true">
          <span className="sr-only">Loading files</span>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className={cn(columns, 'h-11 border-b')}>
              <span />
              <Skeleton className="size-5 rounded-sm" />
              <Skeleton shape="text" className={i % 2 ? 'w-40' : 'w-56'} />
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="border-y">{empty}</div>
      ) : (
        <div
          ref={list}
          role="listbox"
          aria-multiselectable="true"
          aria-label={path.at(-1)?.label ?? 'Files'}
          onKeyDown={keys}
          className={cn(
            'select-none',
            view === 'grid' && 'grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3 pt-1',
          )}
        >
          {sorted.map((file, i) => {
            const Icon = ICON[file.kind]
            const on = chosen.has(file.id)
            const icon = (
              <Icon
                key="icon"
                aria-hidden
                weight={file.kind === 'folder' ? 'fill' : 'regular'}
                className={cn('size-5', file.kind === 'folder' ? 'text-brand-text' : 'text-muted-foreground')}
              />
            )
            return view === 'list' ? (
              <div
                key={file.id}
                {...option(file, i)}
                className={cn(
                  columns,
                  'group/file h-11 cursor-default border-b text-sm -outline-offset-2 hover:bg-muted',
                  on && 'bg-brand-soft hover:bg-brand-soft',
                )}
              >
                {mark(on)}
                {icon}
                <span className="truncate">{file.name}</span>
                <span className="hidden text-muted-foreground @xl:block">{file.changed}</span>
                <span className="text-right text-muted-foreground tabular-nums">{file.size}</span>
              </div>
            ) : (
              <div
                key={file.id}
                {...option(file, i)}
                className={cn(
                  'group/file relative grid cursor-default gap-2 rounded-2xl p-2 text-sm [--outer-radius:var(--radius-2xl)] hover:bg-muted',
                  on && 'bg-brand-soft hover:bg-brand-soft',
                )}
              >
                <div className="grid aspect-4/3 place-items-center overflow-hidden rounded-inner-2 bg-sunken [&>svg]:size-9">
                  {file.preview ?? icon}
                </div>
                <span className="absolute top-3.5 left-3.5">{mark(on)}</span>
                <div className="grid px-1">
                  <span className="truncate" title={file.name}>
                    {file.name}
                  </span>
                  <span className="text-muted-foreground text-xs">{file.size}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
