'use client'

import { MotionConfig, motion } from 'motion/react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export type LayoutView = 'list' | 'grid' | 'board'

export interface LayoutSwitchProps<T> extends Omit<ComponentProps<'ul'>, 'children'> {
  view: LayoutView
  items: T[]
  getKey: (item: T) => string
  /** Columns of the board, in order. An item whose group is not listed here is not on the board. */
  groups?: { id: string; name: ReactNode }[]
  getGroup?: (item: T) => string
  /** The same item in each view. Keep the title the same in all three, so the eye can follow it. */
  renderItem: (item: T, view: LayoutView) => ReactNode
}

/**
 * One list that is laid out three ways. The items stay the same elements, so focus, open menus and typed
 * text survive the change, and switching again half way turns them round from where they are.
 * On a phone the board is one column with the groups under each other.
 */
export function LayoutSwitch<T>({
  view,
  items,
  getKey,
  groups = [],
  getGroup,
  renderItem,
  className,
  ...props
}: LayoutSwitchProps<T>) {
  const board = view === 'board' && getGroup
  // Everything that can move an item. Other renders are not measured.
  const place = `${view} ${items.map((i) => `${getKey(i)}:${getGroup?.(i)}`).join()}`

  const card = (item: T, column?: number, row?: number) => (
    <li
      key={getKey(item)}
      style={board ? ({ '--column': column, '--row': row } as CSSProperties) : undefined}
      className={cn('relative min-w-0', board && 'sm:col-(--column) sm:row-(--row)')}
    >
      {/* The frame may stretch on the way. The content only travels, so text is never squeezed. */}
      <motion.div
        layout
        layoutDependency={place}
        aria-hidden="true"
        className="panel absolute inset-0"
        style={{ borderRadius: 10 }}
      />
      <motion.div layout="position" layoutDependency={place} className="relative h-full">
        {renderItem(item, view)}
      </motion.div>
    </li>
  )

  // One flat list in every view. With a wrapper around each group React would build the items anew.
  const rows = board
    ? groups.flatMap((group, g) => {
        const inside = items.filter((i) => getGroup(i) === group.id)
        return [
          <li
            key={`group ${group.id}`}
            style={{ '--column': g + 1 } as CSSProperties}
            className="flex justify-between gap-2 pt-2 font-semibold text-sm sm:col-(--column) sm:row-1"
          >
            {group.name}
            <span className="font-normal text-muted-foreground tabular-nums">{inside.length}</span>
          </li>,
          ...inside.map((item, i) => card(item, g + 1, i + 2)),
        ]
      })
    : items.map((item) => card(item))

  return (
    <MotionConfig reducedMotion="user" transition={spring.settle}>
      <ul
        data-slot="layout-switch"
        data-view={view}
        className={cn(
          'grid w-full',
          view === 'list' && 'gap-2',
          view === 'grid' && 'grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-3',
          view === 'board' && 'items-start gap-3 sm:auto-cols-fr',
          className,
        )}
        {...props}
      >
        {rows}
      </ul>
    </MotionConfig>
  )
}
