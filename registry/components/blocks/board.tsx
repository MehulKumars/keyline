'use client'

import { DotsThreeIcon, PlusIcon } from '@phosphor-icons/react'
import { MotionConfig, motion } from 'motion/react'
import {
  Fragment,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export interface BoardColumn {
  id: string
  title: string
  icon?: ReactNode
  /** The most cards that should be here at once. Going over is shown, not prevented. */
  limit?: number
}

export interface BoardCard {
  id: string
  column: string
  /** Spoken name, used in announcements and for the card's menu. */
  title: string
}

export interface BoardProps<T extends BoardCard> {
  columns: BoardColumn[]
  /** In order. Cards of one column keep the order they have here. */
  cards: T[]
  /** Give the change to `moveCard` and keep the result. */
  onMove: (id: string, column: string, index: number) => void
  renderCard: (card: T) => ReactNode
  onAdd?: (column: string) => void
  /** A click on a card, or Enter while it has the focus. */
  onOpen?: (card: T) => void
  /** Takes the place of the card's own menu. `false` when a context menu around the board does it. */
  renderMenu?: false | ((card: T) => ReactNode)
  label: string
  /** The level of the column titles. `h2` when the board is the page. */
  heading?: 'h2' | 'h3'
  className?: string
}

/** Puts a card in a column at an index and leaves the order of the others alone. */
export function moveCard<T extends BoardCard>(
  cards: readonly T[],
  id: string,
  column: string,
  index: number,
) {
  const card = cards.find((c) => c.id === id)
  if (!card) return [...cards]
  const rest = cards.filter((c) => c.id !== id)
  const before = rest.filter((c) => c.column === column)[index]
  const at = before ? rest.indexOf(before) : rest.length
  return [...rest.slice(0, at), { ...card, column }, ...rest.slice(at)]
}

interface Drag {
  id: string
  width: number
  height: number
  /** Where the pointer holds the card. */
  grab: { x: number; y: number }
  x: number
  y: number
  over: { column: string; index: number }
}

/**
 * Columns of cards that move by dragging, with the keyboard (Space picks up, arrows move,
 * Space puts down, Escape puts back) or through each card's menu.
 */
export function Board<T extends BoardCard>({
  columns,
  cards,
  onMove,
  renderCard,
  onAdd,
  onOpen,
  renderMenu,
  label,
  heading: Heading = 'h3',
  className,
}: BoardProps<T>) {
  const root = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [held, setHeld] = useState<{ id: string; column: string; index: number } | null>(null)
  const [said, setSaid] = useState('')
  const start = useRef<{ id: string; x: number; y: number; timer?: ReturnType<typeof setTimeout> } | null>(
    null,
  )
  const live = useRef<Drag | null>(null)
  const focusNext = useRef<string | null>(null)
  const help = useId()
  live.current = drag

  const inColumn = (column: string) => cards.filter((c) => c.column === column)
  const name = (column: string) => columns.find((c) => c.id === column)?.title ?? column
  const element = (id: string) => root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`)

  // A card that changes column is a new element, so focus has to follow it.
  useEffect(() => {
    if (!focusNext.current) return
    const card = element(focusNext.current)
    focusNext.current = null
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })

  // While a finger carries a card the page must not scroll under it.
  useEffect(() => {
    const box = root.current
    const hold = (event: TouchEvent) => live.current && event.preventDefault()
    box?.addEventListener('touchmove', hold, { passive: false })
    return () => box?.removeEventListener('touchmove', hold)
  }, [])

  function target(x: number, y: number, id: string) {
    for (const box of root.current?.querySelectorAll<HTMLElement>('[data-column]') ?? []) {
      const r = box.getBoundingClientRect()
      if (x < r.left || x > r.right) continue
      const others = [...box.querySelectorAll<HTMLElement>('[data-card]')].filter(
        (c) => c.dataset.card !== id,
      )
      const index = others.findIndex((c) => {
        const { top, height } = c.getBoundingClientRect()
        return y < top + height / 2
      })
      return { column: box.dataset.column as string, index: index < 0 ? others.length : index }
    }
    return null
  }

  function begin(id: string, x: number, y: number) {
    const box = element(id)?.getBoundingClientRect()
    const card = cards.find((c) => c.id === id)
    if (!box || !card) return
    setDrag({
      id,
      width: box.width,
      height: box.height,
      grab: { x: x - box.left, y: y - box.top },
      x,
      y,
      over: { column: card.column, index: inColumn(card.column).findIndex((c) => c.id === id) },
    })
  }

  const down = (event: PointerEvent, id: string) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button, a, input')) return
    const { clientX: x, clientY: y, pointerId, currentTarget } = event
    start.current = { id, x, y }
    if (event.pointerType === 'mouse') currentTarget.setPointerCapture(pointerId)
    // On touch a short hold picks the card up, so a swipe still scrolls.
    else
      start.current.timer = setTimeout(() => {
        currentTarget.setPointerCapture(pointerId)
        begin(id, x, y)
      }, 220)
  }

  const move = (event: PointerEvent) => {
    const from = start.current
    if (!from) return
    const { clientX: x, clientY: y } = event
    const far = Math.hypot(x - from.x, y - from.y) > 5
    if (!drag) {
      if (!far) return
      if (event.pointerType === 'mouse') begin(from.id, x, y)
      else stop()
      return
    }
    const box = root.current?.getBoundingClientRect()
    if (box && x > box.right - 32) root.current?.scrollBy({ left: 14 })
    if (box && x < box.left + 32) root.current?.scrollBy({ left: -14 })
    setDrag({ ...drag, x, y, over: target(x, y, drag.id) ?? drag.over })
  }

  function stop() {
    clearTimeout(start.current?.timer)
    start.current = null
    setDrag(null)
  }

  const up = (card: T) => {
    // A press that went nowhere is a click. `start` is only set when it did not begin on a button.
    if (!drag && start.current?.id === card.id) onOpen?.(card)
    if (drag) {
      onMove(drag.id, drag.over.column, drag.over.index)
      setSaid(`Moved to ${name(drag.over.column)}, position ${drag.over.index + 1}.`)
    }
    stop()
  }

  const keys = (event: KeyboardEvent, card: T) => {
    if (event.target !== event.currentTarget) return
    const column = columns.findIndex((c) => c.id === card.column)
    const here = inColumn(card.column)
    const index = here.findIndex((c) => c.id === card.id)
    const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key]

    if (event.key === 'Enter' && !held && onOpen) {
      event.preventDefault()
      onOpen(card)
    } else if (event.key === ' ' || (event.key === 'Enter' && held)) {
      event.preventDefault()
      if (held) {
        setHeld(null)
        setSaid(`${card.title} put down in ${name(card.column)}, position ${index + 1} of ${here.length}.`)
      } else {
        setHeld({ id: card.id, column: card.column, index })
        setSaid(
          `${card.title} picked up. Move it with the arrow keys, Space puts it down, Escape puts it back.`,
        )
      }
    } else if (event.key === 'Escape' && held) {
      event.preventDefault()
      onMove(held.id, held.column, held.index)
      focusNext.current = held.id
      setHeld(null)
      setSaid(`${card.title} is back in ${name(held.column)}.`)
    } else if (step) {
      event.preventDefault()
      const [dx = 0, dy = 0] = step
      if (held) {
        const to = columns[column + dx]
        if (!to) return
        const most = dx ? inColumn(to.id).length : here.length - 1
        const next = Math.min(most, Math.max(0, index + dy))
        if (!dx && next === index) return
        focusNext.current = card.id
        onMove(card.id, to.id, next)
        setSaid(`${to.title}, position ${next + 1} of ${most + 1}.`)
      } else if (dy) element(here[index + dy]?.id ?? '')?.focus()
      else
        for (let i = column + dx; columns[i]; i += dx) {
          const there = inColumn(columns[i]?.id ?? '')
          if (!there.length) continue
          element(there[Math.min(index, there.length - 1)]?.id ?? '')?.focus()
          break
        }
    }
  }

  const slot = drag && (
    <li
      aria-hidden
      className="shrink-0 rounded-inner-2 border border-brand-line border-dashed bg-brand-soft"
      style={{ height: drag.height }}
    />
  )
  const carried = drag && cards.find((c) => c.id === drag.id)

  return (
    <MotionConfig reducedMotion="user" transition={spring.settle}>
      <section
        ref={root}
        aria-label={label}
        data-slot="board"
        className={cn(
          'relative flex min-h-0 w-full snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain pb-2',
          drag && 'cursor-grabbing select-none snap-none',
          className,
        )}
      >
        <p id={help} className="sr-only">
          Press Space to pick up, then use the arrow keys.
        </p>
        <p role="status" className="sr-only">
          {said}
        </p>
        {columns.map((column) => {
          const here = inColumn(column.id)
          const over = column.limit !== undefined && here.length > column.limit
          const others = here.filter((c) => c.id !== drag?.id)
          const goal = drag?.over.column === column.id ? drag.over.index : -1
          return (
            <section
              key={column.id}
              aria-label={column.title}
              data-column={column.id}
              className="flex max-h-full w-[78%] min-w-60 max-w-80 shrink-0 snap-start flex-col rounded-xl bg-sunken [--outer-radius:var(--radius-xl)] sm:w-auto sm:flex-1"
            >
              <header className="flex h-11 shrink-0 items-center gap-2 px-3 text-sm [&>svg]:size-4 [&>svg]:shrink-0">
                {column.icon}
                <Heading className="truncate font-semibold">{column.title}</Heading>
                <span
                  className={cn(
                    'text-muted-foreground tabular-nums',
                    over && 'font-medium text-warning-text',
                  )}
                >
                  {column.limit === undefined ? here.length : `${here.length} of ${column.limit}`}
                  {over && <span className="sr-only">, over the limit</span>}
                </span>
                {onAdd && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Add to ${column.title}`}
                    className="-mr-1.5 ml-auto text-muted-foreground"
                    onClick={() => onAdd(column.id)}
                  >
                    <PlusIcon />
                  </Button>
                )}
              </header>
              <ul className="relative flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain px-2 pt-0.5 pb-2">
                {here.map((card) => (
                  <Fragment key={card.id}>
                    {goal >= 0 && others.indexOf(card) === goal && slot}
                    <motion.li
                      layout="position"
                      data-card={card.id}
                      tabIndex={0}
                      aria-roledescription="card"
                      aria-label={card.title}
                      aria-describedby={help}
                      onKeyDown={(event) => keys(event, card)}
                      onBlur={() => !focusNext.current && held?.id === card.id && setHeld(null)}
                      onPointerDown={(event) => down(event, card.id)}
                      onPointerMove={move}
                      onPointerUp={() => up(card)}
                      onPointerCancel={stop}
                      onContextMenu={(event) => start.current && event.preventDefault()}
                      className={cn(
                        'group/card relative shrink-0 cursor-grab select-none rounded-inner-2 bg-card p-3 text-card-foreground text-sm shadow-xs ring-1 ring-border',
                        // Still there, so it keeps the pointer, but the dashed slot takes its place.
                        drag?.id === card.id && 'absolute opacity-0',
                        held?.id === card.id && 'z-10 shadow-md ring-2 ring-brand',
                      )}
                    >
                      {renderCard(card)}
                      {renderMenu && renderMenu(card)}
                      {renderMenu === undefined && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Move ${card.title}`}
                                className="absolute top-1.5 right-1.5 bg-card text-muted-foreground opacity-0 focus-visible:opacity-100 group-hover/card:opacity-100 group-focus-within/card:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100"
                              />
                            }
                          >
                            <DotsThreeIcon weight="bold" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Move to</DropdownMenuLabel>
                              {columns
                                .filter((c) => c.id !== card.column)
                                .map((c) => (
                                  <DropdownMenuItem
                                    key={c.id}
                                    onClick={() => {
                                      onMove(card.id, c.id, 0)
                                      setSaid(`${card.title} moved to ${c.title}.`)
                                    }}
                                  >
                                    {c.title}
                                  </DropdownMenuItem>
                                ))}
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </motion.li>
                  </Fragment>
                ))}
                {goal >= others.length && slot}
              </ul>
            </section>
          )
        })}
      </section>
      {drag &&
        carried &&
        createPortal(
          <div
            aria-hidden
            className="pointer-events-none fixed top-0 left-0 z-50 rounded-lg bg-card p-3 text-card-foreground text-sm shadow-lg ring-1 ring-border"
            style={{
              width: drag.width,
              transform: `translate(${drag.x - drag.grab.x}px, ${drag.y - drag.grab.y}px)`,
            }}
          >
            {renderCard(carried)}
          </div>,
          document.body,
        )}
    </MotionConfig>
  )
}
