'use client'

import { DotsSixVerticalIcon } from '@phosphor-icons/react'
import { MotionConfig, Reorder, useDragControls } from 'motion/react'
import { type KeyboardEvent, type ReactNode, useId, useState } from 'react'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export interface ReorderListProps<T> {
  items: T[]
  /** Called on every step of a drag, so keep it cheap. Save in `onSettle`. */
  onReorder: (items: T[]) => void
  /** Called once when an item is let go or moved with the keyboard. */
  onSettle?: (items: T[]) => void
  getKey: (item: T) => string
  /** Read out for the handle and when an item moves. */
  getLabel: (item: T) => string
  children: (item: T) => ReactNode
  /** Names the list for screen readers. */
  label: string
  className?: string
  itemClassName?: string
}

export function ReorderList<T>({
  items,
  onReorder,
  onSettle,
  getKey,
  getLabel,
  children,
  label,
  className,
  itemClassName,
}: ReorderListProps<T>) {
  const help = useId()
  const [said, setSaid] = useState('')

  const step = (item: T, e: KeyboardEvent) => {
    // Motion has a keyboard mode of its own on the whole row. The handle replaces it.
    if (e.key !== 'Escape' && e.key !== 'Tab') e.stopPropagation()
    const from = items.indexOf(item)
    const to = { ArrowUp: from - 1, ArrowDown: from + 1, Home: 0, End: items.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    if (to < 0 || to >= items.length || to === from) return
    const next = items.toSpliced(from, 1).toSpliced(to, 0, item)
    onReorder(next)
    onSettle?.(next)
    setSaid(`${getLabel(item)} is now ${to + 1} of ${items.length}`)
  }

  return (
    <MotionConfig reducedMotion="user">
      <Reorder.Group
        as="ol"
        axis="y"
        values={items}
        onReorder={onReorder}
        data-slot="reorder-list"
        aria-label={label}
        className={cn('relative', className)}
      >
        {items.map((item) => (
          <ReorderItem
            key={getKey(item)}
            value={item}
            label={getLabel(item)}
            help={help}
            onKeyDown={(e) => step(item, e)}
            onDragEnd={() => onSettle?.(items)}
            className={itemClassName}
          >
            {children(item)}
          </ReorderItem>
        ))}
      </Reorder.Group>
      <span id={help} hidden>
        Press the up and down arrow keys to move this item.
      </span>
      <span role="status" className="sr-only">
        {said}
      </span>
    </MotionConfig>
  )
}

function ReorderItem<T>({
  value,
  label,
  help,
  onKeyDown,
  onDragEnd,
  className,
  children,
}: {
  value: T
  label: string
  help: string
  onKeyDown: (e: KeyboardEvent) => void
  onDragEnd: () => void
  className?: string
  children: ReactNode
}) {
  const controls = useDragControls()
  const [held, setHeld] = useState(false)
  return (
    <Reorder.Item
      value={value}
      tabIndex={undefined}
      dragListener={false}
      dragControls={controls}
      dragElastic={0.08}
      transition={spring.settle}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => {
        setHeld(false)
        onDragEnd()
      }}
      data-slot="reorder-item"
      data-held={held || undefined}
      className={cn(
        'relative flex items-center gap-1 rounded-lg bg-background transition-shadow duration-quick',
        'data-held:z-10 data-held:shadow-md',
        className,
      )}
    >
      <button
        type="button"
        aria-label={`Move ${label}`}
        aria-describedby={help}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={onKeyDown}
        className={cn(
          'hit-area grid h-control-sm w-6 shrink-0 touch-none place-items-center rounded-sm text-muted-foreground',
          'cursor-grab transition-colors duration-quick hover:text-foreground active:cursor-grabbing',
        )}
      >
        <DotsSixVerticalIcon weight="bold" className="size-4" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  )
}
