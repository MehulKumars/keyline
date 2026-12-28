'use client'

import { CaretRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface TreeNode {
  id: string
  name: string
  /** Having children, even none, makes it a folder. */
  children?: TreeNode[]
}

export interface TreeProps {
  items: TreeNode[]
  /** Names the tree, such as "Project files". */
  label: string
  defaultExpanded?: string[]
  selected?: string
  defaultSelected?: string
  onSelect?: (node: TreeNode) => void
  className?: string
}

interface Row {
  node: TreeNode
  level: number
  parent?: string
  position: number
  size: number
}

/** A file tree. Arrows move and open, Home and End jump, a letter finds the next match. */
export function Tree({
  items,
  label,
  defaultExpanded = [],
  selected,
  defaultSelected,
  onSelect,
  className,
}: TreeProps) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultExpanded))
  const [own, setOwn] = useState(defaultSelected)
  const [focused, setFocused] = useState<string>()
  const refs = useRef(new Map<string, HTMLDivElement>())
  const chosen = selected ?? own

  const rows: Row[] = []
  const walk = (nodes: TreeNode[], level: number, parent?: string) =>
    nodes.forEach((node, i) => {
      rows.push({ node, level, parent, position: i + 1, size: nodes.length })
      if (node.children && open.has(node.id)) walk(node.children, level + 1, node.id)
    })
  walk(items, 1)

  const has = (id?: string) => rows.some((r) => r.node.id === id)
  const tabStop = has(focused) ? focused : has(chosen) ? chosen : rows[0]?.node.id

  const go = (id?: string) => {
    if (!id) return
    setFocused(id)
    refs.current.get(id)?.focus()
  }
  const flip = (id: string, to = !open.has(id)) => {
    const next = new Set(open)
    to ? next.add(id) : next.delete(id)
    setOpen(next)
  }
  const activate = (node: TreeNode) => {
    setFocused(node.id)
    if (node.children) flip(node.id)
    setOwn(node.id)
    onSelect?.(node)
  }
  const key = (e: KeyboardEvent, row: Row, i: number) => {
    const { node, parent } = row
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    if (e.key === 'ArrowDown') go(rows[i + 1]?.node.id)
    else if (e.key === 'ArrowUp') go(rows[i - 1]?.node.id)
    else if (e.key === 'Home') go(rows[0]?.node.id)
    else if (e.key === 'End') go(rows.at(-1)?.node.id)
    else if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      if (node.children && !open.has(node.id)) flip(node.id, true)
      else if (node.children?.length) go(rows[i + 1]?.node.id)
    } else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      if (node.children && open.has(node.id)) flip(node.id, false)
      else go(parent)
    } else if (e.key === 'Enter' || e.key === ' ') activate(node)
    else if (e.key.length === 1) {
      const letter = e.key.toLowerCase()
      go(
        [...rows.slice(i + 1), ...rows.slice(0, i)].find((r) => r.node.name.toLowerCase().startsWith(letter))
          ?.node.id,
      )
    } else return
    e.preventDefault()
  }

  return (
    <div data-slot="tree" role="tree" aria-label={label} className={cn('grid w-full text-sm', className)}>
      {rows.map((row, i) => {
        const { node, level } = row
        const expanded = node.children ? open.has(node.id) : undefined
        const Icon = !node.children ? FileIcon : expanded ? FolderOpenIcon : FolderIcon
        return (
          <div
            key={node.id}
            ref={(el) => {
              if (el) refs.current.set(node.id, el)
              else refs.current.delete(node.id)
            }}
            role="treeitem"
            aria-level={level}
            aria-posinset={row.position}
            aria-setsize={row.size}
            aria-expanded={expanded}
            aria-selected={chosen === node.id}
            tabIndex={tabStop === node.id ? 0 : -1}
            onClick={() => activate(node)}
            onKeyDown={(e) => key(e, row, i)}
            onFocus={() => setFocused(node.id)}
            style={{ paddingInlineStart: `calc(var(--spacing) * ${2 + (level - 1) * 4})` }}
            className="flex h-control-sm min-w-0 cursor-pointer select-none items-center gap-1.5 rounded-sm pr-2 -outline-offset-2 hover:bg-accent aria-selected:bg-brand-soft aria-selected:text-brand-text pointer-coarse:h-11"
          >
            <CaretRightIcon
              aria-hidden
              weight="bold"
              className={cn(
                'size-3 shrink-0 text-muted-foreground transition-transform duration-quick',
                !node.children && 'invisible',
                expanded && 'rotate-90',
              )}
            />
            <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate" title={node.name}>
              {node.name}
            </span>
          </div>
        )
      })}
    </div>
  )
}
