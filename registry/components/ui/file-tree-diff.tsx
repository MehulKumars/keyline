'use client'

import { CaretRightIcon, CheckIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, useMemo, useRef, useState } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/cn'

export interface ChangedFile {
  /** From the root of the project, with slashes. */
  path: string
  change: 'added' | 'changed' | 'removed' | 'moved'
  added: number
  removed: number
  /** Where a moved file was before. */
  from?: string
  viewed?: boolean
}

export interface FileTreeDiffProps
  extends Omit<ComponentProps<'div'>, 'children' | 'onSelect' | 'defaultValue'> {
  files: ChangedFile[]
  /** Path of the file that is open beside the list. */
  value?: string
  /** The file that is open at first, when the list keeps the choice itself. */
  defaultValue?: string
  onValueChange?: (path: string) => void
  /** Names the list, for example "Files in pull request 214". */
  label?: string
}

interface Folder {
  name: string
  path: string
  folders: Folder[]
  files: ChangedFile[]
}
type Row =
  | {
      kind: 'folder'
      path: string
      parent: string
      name: string
      depth: number
      open: boolean
      count: number
    }
  | { kind: 'file'; path: string; parent: string; name: string; depth: number; file: ChangedFile }

const marks = {
  added: { letter: 'A', word: 'added', colour: 'text-success-text' },
  changed: { letter: 'M', word: 'changed', colour: 'text-warning-text' },
  removed: { letter: 'D', word: 'removed', colour: 'text-destructive-text' },
  moved: { letter: 'R', word: 'moved', colour: 'text-info-text' },
}

function build(files: ChangedFile[]): Folder {
  const root: Folder = { name: '', path: '', folders: [], files: [] }
  for (const file of files) {
    let at = root
    for (const part of file.path.split('/').slice(0, -1)) {
      let next = at.folders.find((folder) => folder.name === part)
      if (!next) {
        next = { name: part, path: at.path ? `${at.path}/${part}` : part, folders: [], files: [] }
        at.folders.push(next)
      }
      at = next
    }
    at.files.push(file)
  }
  return root
}

const countIn = (folder: Folder): number =>
  folder.files.length + folder.folders.reduce((sum, inner) => sum + countIn(inner), 0)

function list(folder: Folder, closed: ReadonlySet<string>, depth: number, parent: string, into: Row[]) {
  for (const first of [...folder.folders].sort((a, b) => a.name.localeCompare(b.name))) {
    // Folders with nothing but one folder inside share a row: src/lib/tides.
    let inner = first
    let name = first.name
    while (inner.folders.length === 1 && inner.files.length === 0 && inner.folders[0]) {
      inner = inner.folders[0]
      name += `/${inner.name}`
    }
    const open = !closed.has(inner.path)
    into.push({ kind: 'folder', path: inner.path, parent, name, depth, open, count: countIn(inner) })
    if (open) list(inner, closed, depth + 1, inner.path, into)
  }
  for (const file of [...folder.files].sort((a, b) => a.path.localeCompare(b.path))) {
    into.push({ kind: 'file', path: file.path, parent, name: file.path.split('/').at(-1) ?? '', depth, file })
  }
  return into
}

/** The files a change touches, in their folders, with lines added and removed. */
export function FileTreeDiff({
  files,
  value,
  defaultValue,
  onValueChange,
  label = 'Changed files',
  className,
  ...props
}: FileTreeDiffProps) {
  const tree = useRef<HTMLDivElement>(null)
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set())
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(value ?? defaultValue)
  const [own, setOwn] = useState(defaultValue)
  const chosen = value ?? own
  const find = search.trim().toLowerCase()
  const rows = useMemo(() => {
    const kept = find ? files.filter((file) => file.path.toLowerCase().includes(find)) : files
    return list(build(kept), find ? new Set() : closed, 0, '', [])
  }, [files, find, closed])
  const current = rows.some((row) => row.path === active) ? active : rows[0]?.path
  const added = files.reduce((sum, file) => sum + file.added, 0)
  const removed = files.reduce((sum, file) => sum + file.removed, 0)
  const viewed = files.filter((file) => file.viewed).length

  function toggle(path: string) {
    setClosed((old) => {
      const next = new Set(old)
      if (!next.delete(path)) next.add(path)
      return next
    })
  }
  function act(row: Row) {
    setActive(row.path)
    if (row.kind === 'folder') return toggle(row.path)
    setOwn(row.path)
    onValueChange?.(row.path)
  }
  function focus(path?: string) {
    if (!path) return
    setActive(path)
    for (const element of tree.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? []) {
      if (element.dataset.path === path) element.focus()
    }
  }
  function press(event: KeyboardEvent, row: Row, i: number) {
    const open = row.kind === 'folder' && row.open
    if (event.key === 'ArrowDown') focus(rows[i + 1]?.path)
    else if (event.key === 'ArrowUp') focus(rows[i - 1]?.path)
    else if (event.key === 'Home') focus(rows[0]?.path)
    else if (event.key === 'End') focus(rows.at(-1)?.path)
    else if (event.key === 'ArrowRight' && row.kind === 'folder') {
      if (open) focus(rows[i + 1]?.path)
      else toggle(row.path)
    } else if (event.key === 'ArrowLeft') {
      if (open) toggle(row.path)
      else focus(row.parent)
    } else if (event.key === 'Enter' || event.key === ' ') act(row)
    else return
    event.preventDefault()
  }

  return (
    <div data-slot="file-tree-diff" className={cn('grid w-full min-w-0 gap-2', className)} {...props}>
      {files.length > 0 && (
        <p className="flex flex-wrap items-baseline gap-x-3 px-2 text-sm tabular-nums">
          <span className="font-semibold">
            {files.length} {files.length === 1 ? 'file' : 'files'}
          </span>
          <span className="text-success-text">
            +{added.toLocaleString('en')}
            <span className="sr-only"> lines added</span>
          </span>
          <span className="text-destructive-text">
            −{removed.toLocaleString('en')}
            <span className="sr-only"> lines removed</span>
          </span>
          {viewed > 0 && (
            <span className="ml-auto text-muted-foreground">
              {viewed} of {files.length} viewed
            </span>
          )}
        </p>
      )}
      {files.length > 8 && (
        <InputGroup className="h-control-sm">
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput
            aria-label={`Search in ${label}`}
            placeholder="Search files"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
      )}
      {rows.length === 0 ? (
        <p className="px-2 py-3 text-muted-foreground text-sm">
          {files.length === 0
            ? 'Nothing has changed.'
            : `No changed file has "${search.trim()}" in its path.`}
        </p>
      ) : (
        <div ref={tree} role="tree" aria-label={label} className="min-w-0 text-sm">
          {rows.map((row, i) => (
            <div
              key={`${row.kind}:${row.path}`}
              role="treeitem"
              data-path={row.path}
              tabIndex={row.path === current ? 0 : -1}
              aria-level={row.depth + 1}
              aria-expanded={row.kind === 'folder' ? row.open : undefined}
              aria-selected={row.kind === 'file' && row.path === chosen}
              title={row.kind === 'file' && row.file.from ? `${row.file.from} to ${row.path}` : row.path}
              className={cn(
                'flex min-h-8 cursor-pointer select-none items-center gap-2 rounded-sm pr-2 -outline-offset-2 hover:bg-accent pointer-coarse:min-h-11',
                'aria-selected:bg-brand-soft aria-selected:text-brand-text',
              )}
              style={{ paddingLeft: `${row.depth * 1 + 0.5}rem` }}
              onFocus={() => setActive(row.path)}
              onClick={() => act(row)}
              onKeyDown={(event) => press(event, row, i)}
            >
              {row.kind === 'folder' ? (
                <>
                  <CaretRightIcon
                    aria-hidden
                    className={cn(
                      'size-3 shrink-0 text-muted-foreground transition-[rotate] duration-quick motion-reduce:transition-none',
                      row.open && 'rotate-90',
                    )}
                  />
                  <span className="min-w-0 truncate text-muted-foreground">{row.name}</span>
                  {!row.open && (
                    <span className="ml-auto text-muted-foreground text-xs tabular-nums">{row.count}</span>
                  )}
                </>
              ) : (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      'w-3 shrink-0 text-center font-mono font-semibold text-xs',
                      marks[row.file.change].colour,
                    )}
                  >
                    {marks[row.file.change].letter}
                  </span>
                  <span
                    className={cn(
                      'min-w-0 truncate',
                      row.file.change === 'removed' && 'line-through',
                      row.path === chosen && 'font-medium',
                      row.file.viewed && row.path !== chosen && 'text-muted-foreground',
                    )}
                  >
                    {row.name}
                  </span>
                  <span className="sr-only">{marks[row.file.change].word}</span>
                  {row.file.viewed && (
                    <CheckIcon aria-label="viewed" className="size-3.5 shrink-0 text-muted-foreground" />
                  )}
                  <span className="ml-auto flex shrink-0 gap-2 text-xs tabular-nums">
                    {row.file.added > 0 && <span className="text-success-text">+{row.file.added}</span>}
                    {row.file.removed > 0 && (
                      <span className="text-destructive-text">−{row.file.removed}</span>
                    )}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
