'use client'

import { ArrowLeftIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export interface InboxItem {
  id: string
  /** Who or what it is from. */
  from: string
  title: string
  preview?: string
  time: string
  unread?: boolean
  /** A Badge, an icon or an Avatar at the start of the row. */
  media?: ReactNode
  badge?: ReactNode
}

export interface SplitInboxProps {
  items: InboxItem[]
  selected: string | null
  onSelect: (id: string) => void
  /** The open item. Rendered on the right, or as the second step on a phone. */
  detail: ReactNode
  /** Names the list, such as "Messages". */
  label: string
  /** Above the list: a filter, a count, a button. */
  toolbar?: ReactNode
  /** Instead of the list when there is nothing in it. */
  empty?: ReactNode
  /** Instead of the detail when nothing is selected. */
  placeholder?: ReactNode
  loading?: boolean
  /** Raise this to open the item in a narrow place, when it was chosen outside the list. */
  opened?: number
  /** Extra keys while the list has focus, such as E for archive. Return true when it did something. */
  onKey?: (event: KeyboardEvent, id: string) => boolean
  className?: string
}

/**
 * A list and the open item side by side. Up and down open the next one, so a whole
 * inbox can be read without the mouse. In a narrow place the item takes the list's place.
 */
export function SplitInbox({
  items,
  selected,
  onSelect,
  detail,
  label,
  toolbar,
  empty,
  placeholder = 'Choose one from the list. The up and down keys move through it.',
  loading,
  opened = 0,
  onKey,
  className,
}: SplitInboxProps) {
  // Only matters in a narrow place, where one of the two is on screen.
  const [reading, setReading] = useState(false)
  const [known, setKnown] = useState(opened)
  if (opened !== known) {
    setKnown(opened)
    setReading(true)
  }
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const pane = useRef<HTMLElement>(null)
  const at = items.findIndex((item) => item.id === selected)

  const show = (index: number) => {
    const next = items[index]
    if (!next) return
    onSelect(next.id)
    list.current?.children[index]?.scrollIntoView({ block: 'nearest' })
  }

  const keys = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (selected && onKey?.(event, selected)) return event.preventDefault()
    const to = {
      ArrowDown: at + 1,
      j: at + 1,
      ArrowUp: Math.max(0, at - 1),
      k: Math.max(0, at - 1),
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (to !== undefined) {
      event.preventDefault()
      show(to)
    } else if (event.key === 'Enter' && selected) {
      event.preventDefault()
      setReading(true)
      requestAnimationFrame(() => pane.current?.focus())
    }
  }

  return (
    <div data-slot="split-inbox" className={cn('@container flex min-h-0 w-full flex-1', className)}>
      <div
        className={cn(
          'min-h-0 w-full flex-col @3xl:flex @3xl:w-80 @3xl:shrink-0 @3xl:border-r @5xl:w-96',
          reading ? 'hidden' : 'flex',
        )}
      >
        {toolbar && <div className="shrink-0 border-b px-3 py-2">{toolbar}</div>}
        {loading ? (
          <div aria-busy="true" className="divide-y divide-border">
            <span className="sr-only">Loading {label}</span>
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="grid gap-2 px-4 py-3.5">
                <Skeleton shape="text" className="w-28" />
                <Skeleton shape="text" className={i % 2 ? 'w-3/4' : 'w-11/12'} />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="grid flex-1 place-items-center">{empty}</div>
        ) : (
          <div
            ref={list}
            role="listbox"
            aria-label={label}
            aria-activedescendant={at >= 0 ? `${id}-${selected}` : undefined}
            tabIndex={0}
            onKeyDown={keys}
            className="group/list min-h-0 flex-1 overflow-y-auto overscroll-contain -outline-offset-2 focus-visible:outline-none"
          >
            {items.map((item) => {
              const on = item.id === selected
              return (
                // biome-ignore lint/a11y/useKeyWithClickEvents: the listbox around it takes the keys
                <div
                  key={item.id}
                  id={`${id}-${item.id}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={on}
                  onClick={() => {
                    onSelect(item.id)
                    setReading(true)
                  }}
                  className={cn(
                    'relative flex cursor-pointer select-none gap-3 border-b px-4 py-3 text-sm outline-none hover:bg-muted',
                    on &&
                      '@3xl:bg-brand-soft @3xl:hover:bg-brand-soft group-focus-visible/list:outline-2 group-focus-visible/list:outline-solid group-focus-visible/list:outline-ring group-focus-visible/list:-outline-offset-2',
                  )}
                >
                  {item.unread && (
                    <span className="absolute top-[1.15rem] left-1.5 size-1.5 rounded-full bg-brand">
                      <span className="sr-only">Unread</span>
                    </span>
                  )}
                  {item.media}
                  <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-0.5">
                    <div className="flex items-baseline gap-3">
                      <span className={cn('min-w-0 flex-1 truncate', item.unread && 'font-semibold')}>
                        {item.from}
                      </span>
                      <span className="shrink-0 text-muted-foreground text-xs">{item.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn('min-w-0 flex-1 truncate', item.unread && 'font-medium')}>
                        {item.title}
                      </span>
                      {item.badge}
                    </div>
                    {item.preview && <p className="truncate text-muted-foreground">{item.preview}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <section
        ref={pane}
        tabIndex={-1}
        aria-label={items[at]?.title ?? 'Nothing open'}
        className={cn(
          'min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain outline-none @3xl:flex',
          reading ? 'flex' : 'hidden',
        )}
      >
        <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center border-b bg-background px-2 @3xl:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setReading(false)
              requestAnimationFrame(() => list.current?.focus())
            }}
          >
            <ArrowLeftIcon /> {label}
          </Button>
        </div>
        {loading ? null : selected && at >= 0 ? (
          detail
        ) : (
          <p className="m-auto max-w-[30ch] p-8 text-center text-muted-foreground text-sm">{placeholder}</p>
        )}
      </section>
    </div>
  )
}
