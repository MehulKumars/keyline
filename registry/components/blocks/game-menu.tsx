'use client'

import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { type PadButton, useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export type GameMenuItem = {
  label: string
  /** One line about it, shown at the bottom while it is chosen. */
  hint?: string
  disabled?: boolean
} & (
  | { kind?: 'action'; onSelect: () => void }
  /** Left and right change it. */
  | {
      kind: 'range'
      value: number
      min?: number
      max?: number
      step?: number
      onChange: (value: number) => void
    }
  | { kind: 'choice'; value: string; options: string[]; onChange: (value: string) => void }
)

export interface GameMenuProps extends Omit<ComponentProps<'nav'>, 'title'> {
  /** The name of the game, or "Paused". */
  title: ReactNode
  /** Names the menu for people who hear it. */
  label: string
  items: GameMenuItem[]
  /** Escape, the B button and the Start button. Leave it out on a main menu. */
  onClose?: () => void
  /** Takes the focus when it appears, so keys work at once. */
  autoFocus?: boolean
}

/** Works with arrow keys, W and S, a mouse and a gamepad. The keys shown at the bottom follow what you last used. */
export function GameMenu({ title, label, items, onClose, autoFocus, className, ...props }: GameMenuProps) {
  const first = items.findIndex((i) => !i.disabled)
  const [at, setAt] = useState(Math.max(0, first))
  const [pad, setPad] = useState(false)
  const rows = useRef<(HTMLElement | null)[]>([])

  // Only when the menu appears. Later changes to the items must not move the person.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (autoFocus) rows.current[Math.max(0, first)]?.focus({ preventScroll: true })
  }, [])

  const go = (to: number) => {
    setAt(to)
    rows.current[to]?.focus({ preventScroll: true })
  }
  const move = (by: 1 | -1) => {
    let next = at
    do next = (next + by + items.length) % items.length
    while (items[next]?.disabled && next !== at)
    go(next)
  }
  const change = (by: 1 | -1) => {
    const item = items[at]
    if (item?.kind === 'range') {
      const { min = 0, max = 10, step = 1 } = item
      item.onChange(Math.min(max, Math.max(min, item.value + step * by)))
    } else if (item?.kind === 'choice') {
      const i = item.options.indexOf(item.value)
      item.onChange(item.options[(i + by + item.options.length) % item.options.length] as string)
    }
  }
  const act = () => {
    const item = items[at]
    if (!item || item.disabled) return
    if (item.kind === 'range' || item.kind === 'choice') change(1)
    else item.onSelect()
  }
  const press = (button: PadButton) => {
    if (button === 'up') move(-1)
    else if (button === 'down') move(1)
    else if (button === 'left') change(-1)
    else if (button === 'right') change(1)
    else if (button === 'confirm') act()
    else onClose?.()
  }
  useGamepad((button) => {
    setPad(true)
    press(button)
  })

  const key = (e: KeyboardEvent) => {
    const names: Record<string, PadButton> = {
      ArrowUp: 'up',
      w: 'up',
      ArrowDown: 'down',
      s: 'down',
      ArrowLeft: 'left',
      a: 'left',
      ArrowRight: 'right',
      d: 'right',
      Escape: 'back',
    }
    const name = names[e.key]
    setPad(false)
    if (!name || e.ctrlKey || e.metaKey || e.altKey) return
    if (name === 'back' && !onClose) return
    e.preventDefault()
    press(name)
  }

  const chosen = items[at]
  return (
    <nav
      data-slot="game-menu"
      aria-label={label}
      onKeyDown={key}
      className={cn('flex w-full max-w-md flex-col text-foreground', className)}
      {...props}
    >
      <div className="type-display text-5xl">{title}</div>
      <ul className="mt-8 grid gap-0.5">
        {items.map((item, i) => {
          const on = i === at
          const row = cn(
            'group/row relative flex h-control-lg w-full items-center justify-between gap-6 rounded-none px-0 text-left font-normal text-xl transition-[translate,color] duration-quick ease-out hover:bg-transparent active:scale-100 motion-reduce:translate-none',
            on ? 'translate-x-4 text-foreground' : 'text-muted-foreground',
            'before:absolute before:-left-4 before:h-6 before:w-1 before:bg-brand before:opacity-0 before:transition-opacity',
            on && 'before:opacity-100',
          )
          const shared = {
            onFocus: () => setAt(i),
            onPointerMove: () => at !== i && !item.disabled && go(i),
          }
          if (item.kind === 'range') {
            const { min = 0, max = 10, step = 1 } = item
            const count = Math.round((max - min) / step)
            return (
              <li key={item.label}>
                <div
                  ref={(el) => {
                    rows.current[i] = el
                  }}
                  role="slider"
                  tabIndex={on ? 0 : -1}
                  aria-label={item.label}
                  aria-valuemin={min}
                  aria-valuemax={max}
                  aria-valuenow={item.value}
                  className={cn(row, 'cursor-pointer outline-offset-4')}
                  {...shared}
                >
                  {item.label}
                  <span aria-hidden className="flex gap-1 pr-4">
                    {Array.from({ length: count }, (_, n) => {
                      const value = min + (n + 1) * step
                      return (
                        <span
                          key={n}
                          // Pressing the last lit block puts it out, or the lowest value could not be reached.
                          onPointerDown={() => item.onChange(value === item.value ? value - step : value)}
                          className={cn('h-5 w-2', value <= item.value ? 'bg-brand' : 'bg-foreground/20')}
                        />
                      )
                    })}
                  </span>
                </div>
              </li>
            )
          }
          return (
            <li key={item.label}>
              <Button
                ref={(el: HTMLElement | null) => {
                  rows.current[i] = el
                }}
                variant="ghost"
                tabIndex={on ? 0 : -1}
                disabled={item.disabled}
                aria-label={item.kind === 'choice' ? `${item.label}: ${item.value}` : undefined}
                onClick={() => {
                  setAt(i)
                  if (item.kind === 'choice') {
                    const n = item.options.indexOf(item.value)
                    item.onChange(item.options[(n + 1) % item.options.length] as string)
                  } else item.onSelect()
                }}
                className={cn(row, 'outline-offset-4')}
                {...shared}
              >
                {item.label}
                {item.kind === 'choice' && <span className="pr-4 text-foreground">{item.value}</span>}
              </Button>
            </li>
          )
        })}
      </ul>
      <div className="mt-8 flex min-h-12 flex-wrap items-end justify-between gap-x-6 gap-y-3 text-muted-foreground text-sm">
        <p className="max-w-[34ch]" aria-live="polite">
          {chosen?.hint}
        </p>
        <p className="flex items-center gap-1.5 max-sm:hidden" aria-hidden>
          <Kbd>{pad ? 'A' : 'Enter'}</Kbd>{' '}
          {chosen?.kind === 'range' || chosen?.kind === 'choice' ? 'change' : 'choose'}
          {onClose && (
            <>
              <Kbd className="ml-3">{pad ? 'B' : 'Esc'}</Kbd> back
            </>
          )}
        </p>
      </div>
    </nav>
  )
}
