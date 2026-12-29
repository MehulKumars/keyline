'use client'

import { CaretRightIcon } from '@phosphor-icons/react'
import { type ComponentProps, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { type Hotkey, useHotkeys } from '@/hooks/use-hotkeys'
import { cn } from '@/lib/cn'

export interface RowSection<T> {
  id: string
  title: string
  icon?: ReactNode
  items: T[]
  /** At the end of the heading, such as a button that adds a row here. */
  action?: ReactNode
}

export interface RowListProps<T> extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the rows are: "Issues". */
  label: string
  sections: RowSection<T>[]
  getKey: (item: T) => string
  /** Spoken name of a row, also used by its checkbox. */
  getLabel: (item: T) => string
  /** What stands in the row after the checkbox. Links and buttons in it keep working. */
  renderRow: (item: T, state: { active: boolean; selected: boolean }) => ReactNode
  /** Click or Enter on a row. */
  onOpen?: (item: T) => void
  selected?: string[]
  onSelectedChange?: (keys: string[]) => void
  /** The row the keyboard or the pointer is on. Shortcuts of the page act on this one. */
  active?: string | null
  onActiveChange?: (key: string | null) => void
  /**
   * `page`: J, K, arrows, X and Enter work without clicking into the list first. For the one main list
   * of a screen. `self`: only while the focus is inside.
   */
  keys?: 'page' | 'self'
  /** Headings that start closed. */
  defaultClosed?: string[]
  /** A list with one section often needs no heading. */
  hideHeadings?: boolean
  rowClassName?: string
}

/**
 * Rows under headings that fold, made for keyboards: J and K move, X selects, Shift and an arrow
 * select on, Enter opens. For work that is read down the page. For numbers in columns use Data table.
 */
export function RowList<T>({
  label,
  sections,
  getKey,
  getLabel,
  renderRow,
  onOpen,
  selected = [],
  onSelectedChange,
  active: activeProp,
  onActiveChange,
  keys = 'self',
  defaultClosed = [],
  hideHeadings,
  rowClassName,
  className,
  ...props
}: RowListProps<T>) {
  const root = useRef<HTMLDivElement>(null)
  const [inner, setInner] = useState<string | null>(null)
  const [closed, setClosed] = useState<string[]>(defaultClosed)
  /** Where a Shift click or Shift arrow counts from. */
  const from = useRef<string | null>(null)
  const active = activeProp === undefined ? inner : activeProp

  const rows = sections.flatMap((s) => (closed.includes(s.id) ? [] : s.items))
  const order = rows.map(getKey)
  const at = active === null ? -1 : order.indexOf(active)
  const on = new Set(selected)
  // One row can always be reached with Tab.
  const stop = at >= 0 ? active : order[0]

  const activate = (key: string | null) => {
    if (key === active) return
    setInner(key)
    onActiveChange?.(key)
  }
  const element = (key: string) => root.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(key)}"]`)
  const goTo = (index: number) => {
    const key = order[Math.min(order.length - 1, Math.max(0, index))]
    if (key === undefined) return
    activate(key)
    const row = element(key)
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: 'nearest' })
  }

  const toggle = (key: string) => {
    from.current = key
    onSelectedChange?.(on.has(key) ? selected.filter((k) => k !== key) : [...selected, key])
  }
  const extend = (to: string) => {
    const start = order.indexOf(from.current ?? active ?? to)
    const end = order.indexOf(to)
    const range = order.slice(Math.min(start, end), Math.max(start, end) + 1)
    if (from.current === null) from.current = active ?? to
    onSelectedChange?.([...new Set([...selected, ...range])])
  }

  const step = (by: number, select = false) => {
    if (!order.length) return
    const next = at < 0 ? (by > 0 ? 0 : order.length - 1) : at + by
    if (select && onSelectedChange && order[next]) extend(order[next])
    goTo(next)
  }
  const current = () => (at >= 0 ? rows[at] : undefined)
  const inside = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    // Enter on a button or link in the row belongs to that button.
    return !target.closest('a, button, input, summary, [role=button]') || target.hasAttribute('data-row')
  }
  const group = 'Lists'
  const hotkeys: Hotkey[] = [
    { keys: ['j', 'arrowdown'], label: 'Next row', group, run: () => step(1) },
    { keys: ['k', 'arrowup'], label: 'Previous row', group, run: () => step(-1) },
    {
      keys: 'x',
      label: 'Select the row',
      group,
      disabled: !onSelectedChange,
      run: () => at >= 0 && active && toggle(active),
    },
    {
      keys: ['shift+arrowdown', 'shift+j'],
      label: 'Select downwards',
      group,
      disabled: !onSelectedChange,
      run: () => step(1, true),
    },
    {
      keys: ['shift+arrowup', 'shift+k'],
      label: 'Select upwards',
      group,
      disabled: !onSelectedChange,
      run: () => step(-1, true),
    },
    {
      keys: 'mod+a',
      label: 'Select all rows',
      group,
      disabled: !onSelectedChange,
      run: () => onSelectedChange?.(order),
    },
  ]
  // Kept apart from the list above, because it must leave Enter alone on buttons.
  const enter = (event: KeyboardEvent | React.KeyboardEvent) => {
    const item = current()
    if (event.key !== 'Enter' || !item || !onOpen || event.defaultPrevented) return
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (!inside(event as KeyboardEvent)) return
    event.preventDefault()
    onOpen(item)
  }
  useHotkeys(keys === 'page' ? hotkeys : [])
  const pageEnter = useRef(enter)
  useEffect(() => {
    pageEnter.current = enter
  })
  useEffect(() => {
    if (keys !== 'page') return
    // Only when nothing has the focus. A focused row answers by itself.
    const onKey = (event: KeyboardEvent) => event.target === document.body && pageEnter.current(event)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [keys])

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    props.onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === ' ' && (event.target as HTMLElement).hasAttribute('data-row') && active) {
      event.preventDefault()
      if (onSelectedChange) toggle(active)
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      if (!inside(event.nativeEvent)) return
      event.preventDefault()
      return goTo(event.key === 'Home' ? 0 : order.length - 1)
    }
    enter(event)
    if (keys === 'page' || event.defaultPrevented) return
    if (event.metaKey || event.ctrlKey || event.altKey || !inside(event.nativeEvent)) return
    const key = event.key.toLowerCase()
    const by = key === 'arrowdown' || key === 'j' ? 1 : key === 'arrowup' || key === 'k' ? -1 : 0
    if (by) {
      event.preventDefault()
      step(by, event.shiftKey)
    } else if (key === 'x' && active && onSelectedChange) toggle(active)
  }

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    props.onClick?.(event)
    const target = event.target as HTMLElement
    const key = target.closest<HTMLElement>('[data-row]')?.dataset.row
    const item = key === undefined ? undefined : rows[order.indexOf(key)]
    if (event.defaultPrevented || key === undefined || !item) return
    if (target.closest('a, button, input, label, [role=button], [role=checkbox]')) return
    if (onSelectedChange && event.shiftKey) return extend(key)
    if (onSelectedChange && (event.metaKey || event.ctrlKey)) return toggle(key)
    from.current = null
    onOpen?.(item)
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a grid of rows that fold is not a table
    <div
      {...props}
      ref={root}
      role="grid"
      aria-label={label}
      aria-multiselectable={onSelectedChange ? true : undefined}
      data-slot="row-list"
      data-selecting={on.size > 0 || undefined}
      tabIndex={-1}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn('group/list relative text-sm outline-none', className)}
    >
      {sections.map((section) => {
        const shut = closed.includes(section.id)
        return (
          // biome-ignore lint/a11y/useSemanticElements: see above
          <div key={section.id} role="rowgroup">
            {!hideHeadings && (
              // biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: the button inside takes the focus
              <div
                role="row"
                className="sticky top-0 z-10 flex h-control-lg items-center gap-2 border-b bg-sunken pr-3 pl-3"
              >
                {/* biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: same */}
                <div role="rowheader" className="min-w-0">
                  <button
                    type="button"
                    aria-expanded={!shut}
                    onClick={() =>
                      setClosed(shut ? closed.filter((id) => id !== section.id) : [...closed, section.id])
                    }
                    className="hit-area flex min-w-0 cursor-pointer items-center gap-2 rounded-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0"
                  >
                    <CaretRightIcon
                      aria-hidden
                      weight="bold"
                      className={cn(
                        'size-3! text-muted-foreground transition-transform duration-quick',
                        !shut && 'rotate-90',
                      )}
                    />
                    {section.icon}
                    <span className="truncate">{section.title}</span>
                    <span className="font-normal text-muted-foreground tabular-nums">
                      {section.items.length}
                    </span>
                  </button>
                </div>
                {section.action && (
                  // biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: same
                  <div role="gridcell" className="ml-auto flex items-center">
                    {section.action}
                  </div>
                )}
              </div>
            )}
            {!shut &&
              section.items.map((item) => {
                const key = getKey(item)
                const isOn = on.has(key)
                return (
                  // biome-ignore lint/a11y/useSemanticElements: see above
                  <div
                    key={key}
                    role="row"
                    data-row={key}
                    data-active={key === active || undefined}
                    aria-label={getLabel(item)}
                    aria-selected={onSelectedChange ? isOn : undefined}
                    tabIndex={key === stop ? 0 : -1}
                    onFocus={(event) => event.target === event.currentTarget && activate(key)}
                    // Move and not enter, so rows that scroll under a resting pointer do not take over.
                    onPointerMove={(event) => event.pointerType === 'mouse' && activate(key)}
                    onContextMenu={() => activate(key)}
                    className={cn(
                      'group/row flex min-h-control-lg cursor-default items-center border-b border-border/60 pr-3 -outline-offset-2',
                      'data-active:bg-muted aria-selected:bg-brand-soft',
                      onOpen && 'cursor-pointer',
                      !onSelectedChange && 'pl-3',
                      rowClassName,
                    )}
                  >
                    {onSelectedChange && (
                      // biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: the checkbox takes the focus
                      <div role="gridcell" className="grid w-9 shrink-0 place-items-center">
                        <Checkbox
                          tabIndex={-1}
                          aria-label={`Select ${getLabel(item)}`}
                          checked={isOn}
                          onCheckedChange={() => toggle(key)}
                          onClick={(event) => {
                            if (!event.shiftKey) return
                            event.preventDefault()
                            extend(key)
                          }}
                          className="opacity-0 focus-visible:opacity-100 group-data-active/row:opacity-100 group-data-selecting/list:opacity-100 pointer-coarse:opacity-100"
                        />
                      </div>
                    )}
                    {/* biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: the row takes the focus */}
                    <div role="gridcell" className="flex min-w-0 flex-1 items-center gap-2.5 py-1">
                      {renderRow(item, { active: key === active, selected: isOn })}
                    </div>
                  </div>
                )
              })}
          </div>
        )
      })}
    </div>
  )
}
