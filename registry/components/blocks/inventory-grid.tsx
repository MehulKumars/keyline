'use client'

import { CheckIcon } from '@phosphor-icons/react'
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react'
import { Button } from '@/components/ui/button'
import { type PadButton, useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export interface InventoryItem {
  /** The kind of thing. Two stacks with the same id can be put together. */
  id: string
  name: string
  /** An icon or a small picture. */
  picture: ReactNode
  count?: number
  /** How many fit in one place. Above 1 the count is always shown. */
  stack?: number
  about?: ReactNode
  /** Such as "In your hand". Marks the place with a tick. */
  inUse?: string
}

export interface InventoryAction {
  label: string
  onSelect: () => void
  disabled?: boolean
}

export interface InventoryGridProps extends Omit<ComponentProps<'div'>, 'onChange'> {
  /** One entry for each place. `null` is an empty one. */
  items: (InventoryItem | null)[]
  /** Called with the new order after something was moved, swapped or put together. */
  onChange: (items: (InventoryItem | null)[]) => void
  columns?: number
  label?: string
  /** What can be done with a thing. Move is always there. */
  actions?: (item: InventoryItem, place: number) => InventoryAction[]
  /** Escape and the B button, when nothing is being carried. */
  onClose?: () => void
}

const isPile = (item: InventoryItem) => (item.stack ?? 1) > 1

/**
 * What the player carries, with the chosen thing explained beside it. Arrows or a gamepad walk
 * through the places, confirm picks up and puts down. A mouse drags. Move and a tap do the same.
 */
export function InventoryGrid({
  items,
  onChange,
  columns = 5,
  label = 'What you carry',
  actions,
  onClose,
  className,
  ...props
}: InventoryGridProps) {
  const root = useRef<HTMLDivElement>(null)
  const side = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(() => Math.max(0, items.findIndex(Boolean)))
  const [held, setHeld] = useState<number | null>(null)
  const [said, setSaid] = useState('')
  const [drag, setDrag] = useState<{ x: number; y: number; over: number } | null>(null)
  const down = useRef<{ from: number; x: number; y: number; moved?: boolean } | null>(null)

  const chosen = items[at]
  const carried = held === null ? null : items[held]
  const place = (i: number) => `row ${Math.floor(i / columns) + 1}, place ${(i % columns) + 1}`
  const cell = (i: number) => root.current?.querySelector<HTMLElement>(`[data-place="${i}"]`)
  const go = (i: number) => {
    setAt(i)
    cell(i)?.focus({ preventScroll: true })
  }

  const pick = (i: number) => {
    const item = items[i]
    if (!item) return
    setHeld(i)
    setSaid(`${item.name} picked up. Choose a place.`)
  }
  const cancel = () => {
    if (held !== null) setSaid(`${items[held]?.name ?? 'It'} is back where it was.`)
    setHeld(null)
  }
  const put = (from: number, to: number) => {
    setHeld(null)
    const a = items[from]
    const b = items[to]
    if (!a || from === to) return
    const next = [...items]
    if (b && b.id === a.id && isPile(a) && (b.count ?? 1) < (a.stack ?? 1)) {
      const sum = (a.count ?? 1) + (b.count ?? 1)
      const most = a.stack ?? 1
      next[to] = { ...b, count: Math.min(most, sum) }
      next[from] = sum > most ? { ...a, count: sum - most } : null
      setSaid(`${a.name} put together, ${Math.min(most, sum)} now.`)
    } else {
      next[to] = a
      next[from] = b ?? null
      setSaid(b ? `${a.name} and ${b.name} have changed places.` : `${a.name} put in ${place(to)}.`)
    }
    onChange(next)
    setAt(to)
  }
  const press = (i: number) => {
    if (held === null) pick(i)
    else put(held, i)
  }

  const act = (button: PadButton): boolean => {
    const deeds = [...(side.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])]
    const now = deeds.indexOf(document.activeElement as HTMLButtonElement)
    if (button === 'back') {
      if (held !== null) cancel()
      else if (now >= 0) go(at)
      else if (onClose) onClose()
      else return false
      return true
    }
    if (button === 'menu') return false
    if (button === 'confirm') {
      if (now >= 0) deeds[now]?.click()
      else press(at)
      return true
    }
    if (now >= 0) {
      const to = now + (button === 'up' || button === 'left' ? -1 : 1)
      // Before the first action lies the grid again.
      if (to < 0) go(at)
      else deeds[Math.min(to, deeds.length - 1)]?.focus()
      return true
    }
    const x = at % columns
    if (button === 'left' && x > 0) go(at - 1)
    else if (button === 'up' && at >= columns) go(at - columns)
    else if (button === 'right' && x < columns - 1 && at + 1 < items.length) go(at + 1)
    else if (button === 'down' && at + columns < items.length) go(at + columns)
    // Past the right or the lower edge are the actions.
    else if ((button === 'right' || button === 'down') && held === null) deeds[0]?.focus()
    return true
  }
  useGamepad((button) => {
    act(button)
  })
  const key = (e: KeyboardEvent) => {
    const names: Record<string, PadButton> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      Escape: 'back',
    }
    const name = names[e.key]
    if (name && act(name)) e.preventDefault()
  }

  const spot = (e: PointerEvent) => {
    const box = root.current?.getBoundingClientRect()
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-place]')
    const mine = under && root.current?.contains(under)
    return {
      x: e.clientX - (box?.left ?? 0),
      y: e.clientY - (box?.top ?? 0),
      over: mine ? Number(under.dataset.place) : -1,
    }
  }

  const rows = Array.from({ length: Math.ceil(items.length / columns) }, (_, r) =>
    items.slice(r * columns, (r + 1) * columns),
  )
  const used = items.filter(Boolean).length

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrows move between the buttons inside
    <div
      ref={root}
      data-slot="inventory-grid"
      onKeyDown={key}
      className={cn(
        'relative grid w-full max-w-4xl items-start gap-x-10 gap-y-6 text-foreground md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
        className,
      )}
      {...props}
    >
      <div>
        {/* biome-ignore lint/a11y/useSemanticElements: a table cannot be dragged around in */}
        <div
          role="grid"
          aria-label={label}
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          onPointerMove={(e) => {
            const start = down.current
            if (!start) return
            if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return
            if (!start.moved) {
              start.moved = true
              e.currentTarget.setPointerCapture(e.pointerId)
              pick(start.from)
            }
            setDrag(spot(e))
          }}
          onPointerUp={(e) => {
            const start = down.current
            down.current = null
            if (!start?.moved) return
            setDrag(null)
            const { over } = spot(e)
            if (over < 0) cancel()
            else {
              put(start.from, over)
              go(over)
            }
          }}
          onPointerCancel={() => {
            down.current = null
            setDrag(null)
            cancel()
          }}
        >
          {rows.map((row, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: places do not move, things do
            // biome-ignore lint/a11y/useFocusableInteractive: the button in each cell takes the focus
            // biome-ignore lint/a11y/useSemanticElements: see above
            <div key={r} role="row" className="contents">
              {row.map((item, c) => {
                const i = r * columns + c
                const target = held !== null && held !== i && (drag ? drag.over === i : at === i)
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: see above
                  // biome-ignore lint/a11y/useFocusableInteractive: see above
                  // biome-ignore lint/a11y/useSemanticElements: see above
                  <div
                    key={i}
                    role="gridcell"
                    aria-selected={i === at}
                    className="flex aspect-square min-w-0"
                  >
                    <Button
                      variant="ghost"
                      data-place={i}
                      tabIndex={i === at ? 0 : -1}
                      aria-label={
                        item
                          ? `${item.name}${isPile(item) ? `, ${item.count ?? 1}` : ''}${item.inUse ? `, ${item.inUse}` : ''}`
                          : 'Empty'
                      }
                      onFocus={() => setAt(i)}
                      onPointerDown={(e) => {
                        if (e.button === 0 && item && held === null)
                          down.current = { from: i, x: e.clientX, y: e.clientY }
                      }}
                      onClick={(e) => {
                        // Keys, a gamepad and screen readers press without a pointer: that is pick up and put down.
                        if (e.detail === 0 || held !== null) press(i)
                        else go(i)
                      }}
                      className={cn(
                        'relative size-full min-w-0 rounded-sm bg-secondary p-0 hover:bg-secondary-hover active:scale-100 [&_svg]:size-1/2',
                        item && 'touch-none',
                        !item && 'bg-secondary/45',
                        i === at && 'outline-2 outline-foreground -outline-offset-2',
                        target && 'bg-brand-soft outline-2 outline-ring -outline-offset-2',
                      )}
                    >
                      {item && (
                        <span className={cn('grid size-full place-items-center', held === i && 'opacity-35')}>
                          {item.picture}
                        </span>
                      )}
                      {item && isPile(item) && (
                        <span className="absolute right-1.5 bottom-1 font-semibold text-sm tabular-nums">
                          {item.count ?? 1}
                        </span>
                      )}
                      {item?.inUse && (
                        <span className="absolute top-1 left-1 grid size-4 place-items-center rounded-xs bg-brand text-brand-foreground">
                          <CheckIcon weight="bold" className="!size-3" />
                        </span>
                      )}
                    </Button>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <p className="mt-3 text-muted-foreground text-sm tabular-nums">
          {used} of {items.length} places used
        </p>
      </div>

      <div ref={side} className="md:min-h-64">
        {carried ? (
          <div>
            <p className="font-semibold text-lg">{carried.name}</p>
            <p className="mt-1.5 max-w-[40ch] text-muted-foreground">
              Choose a place for it. If something is there already, the two change places.
            </p>
            <Button variant="secondary" className="mt-5" onClick={cancel}>
              Put it back
            </Button>
          </div>
        ) : chosen ? (
          <div>
            <h3 className="wrap-anywhere font-semibold text-lg">{chosen.name}</h3>
            {(isPile(chosen) || chosen.inUse) && (
              <p className="mt-0.5 text-sm tabular-nums">
                {[isPile(chosen) && `${chosen.count ?? 1} of ${chosen.stack} in this place`, chosen.inUse]
                  .filter(Boolean)
                  .join('. ')}
              </p>
            )}
            {chosen.about && <p className="mt-2 max-w-[40ch] text-muted-foreground">{chosen.about}</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              {actions?.(chosen, at).map((a, i) => (
                <Button
                  key={a.label}
                  variant={i ? 'secondary' : 'primary'}
                  disabled={a.disabled}
                  onClick={a.onSelect}
                >
                  {a.label}
                </Button>
              ))}
              <Button
                variant="secondary"
                onClick={() => {
                  pick(at)
                  go(at)
                }}
              >
                Move
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">
            {used ? 'Nothing in this place.' : 'You carry nothing yet. What you pick up lies here.'}
          </p>
        )}
      </div>

      {drag && carried && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 grid size-16 place-items-center rounded-sm bg-popover text-popover-foreground shadow-md [&_svg]:size-1/2"
          style={{ transform: `translate(${drag.x - 32}px, ${drag.y - 32}px)` }}
        >
          {carried.picture}
        </span>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  )
}
