'use client'

import { useRender } from '@base-ui/react/use-render'
import type { Icon } from '@phosphor-icons/react'
import { type ComponentProps, createContext, type RefObject, use, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

const TabBarContext = /* @__PURE__ */ createContext<{ value?: string; onSelect?: (value: string) => void }>(
  {},
)

/** True while the person scrolls down to read. Scrolling up, or reaching either end, brings things back. */
export function useScrolledAway(scroller?: RefObject<HTMLElement | null>) {
  const [away, setAway] = useState(false)
  useEffect(() => {
    const box = scroller?.current
    if (!box) return
    let last = box.scrollTop
    const onScroll = () => {
      const now = box.scrollTop
      const atEnd = now + box.clientHeight >= box.scrollHeight - 8
      if (now < 24 || atEnd) setAway(false)
      // A few pixels of slack, so a resting thumb does not make it flicker.
      else if (Math.abs(now - last) > 6) setAway(now > last)
      else return
      last = now
    }
    box.addEventListener('scroll', onScroll, { passive: true })
    return () => box.removeEventListener('scroll', onScroll)
  }, [scroller])
  return away
}

export interface TabBarProps extends Omit<ComponentProps<'nav'>, 'onSelect'> {
  /** The place that is open. */
  value?: string
  onValueChange?: (value: string) => void
  /** Runs when the open place is pressed again. People expect it to go back to the top. */
  onReselect?: (value: string) => void
  /** The box that scrolls. When given, the bar lies over it and steps aside while reading. */
  scroller?: RefObject<HTMLElement | null>
}

/** The three to five places of a phone app, at the bottom where the thumb is. */
export function TabBar({
  className,
  value,
  onValueChange,
  onReselect,
  scroller,
  children,
  ...props
}: TabBarProps) {
  const away = useScrolledAway(scroller)
  const onSelect = (next: string) => (next === value ? onReselect?.(next) : onValueChange?.(next))
  return (
    <TabBarContext value={{ value, onSelect }}>
      <nav
        data-slot="tab-bar"
        data-away={away || undefined}
        aria-label="Main"
        className={cn(
          'z-20 shrink-0 border-t bg-background pb-[max(0.375rem,var(--safe-bottom,env(safe-area-inset-bottom,0px)))]',
          scroller &&
            'absolute inset-x-0 bottom-0 transition-[translate] duration-panel ease-out focus-within:translate-y-0 data-away:not-focus-within:translate-y-full motion-reduce:transition-none',
          className,
        )}
        {...props}
      >
        <ul className="mx-auto flex max-w-lg px-1">{children}</ul>
      </nav>
    </TabBarContext>
  )
}

/** One place. Pass `render={<a href="…" />}` when each place has its own address. */
export function TabBarItem({
  className,
  value,
  icon: Glyph,
  label,
  badge,
  badgeLabel = 'new',
  render,
  ...props
}: Omit<useRender.ComponentProps<'button'>, 'value'> & {
  value: string
  icon: Icon
  /** One short word. It is always visible, an icon alone is a riddle. */
  label: string
  /** A count, or `true` for a dot when the number does not matter. */
  badge?: number | boolean
  /** What the count counts, read out after the number. */
  badgeLabel?: string
}) {
  const bar = use(TabBarContext)
  const on = bar.value === value
  const item = useRender({
    defaultTagName: 'button',
    render,
    props: {
      'data-slot': 'tab-bar-item',
      'aria-current': on ? 'page' : undefined,
      ...(!render && { type: 'button' as const }),
      onClick: () => bar.onSelect?.(value),
      ...props,
      className: cn(
        'pressable flex min-h-13 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-md pt-1.5 text-muted-foreground text-xs -outline-offset-4',
        'hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-brand-text',
        className,
      ),
      children: (
        <>
          <span className="relative">
            <Glyph aria-hidden weight={on ? 'fill' : 'regular'} className="size-6" />
            {badge === true && (
              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-brand ring-2 ring-background" />
            )}
            {typeof badge === 'number' && badge > 0 && (
              <span
                aria-hidden
                className="absolute -top-1 left-3.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 font-semibold text-brand-foreground text-xs tabular-nums leading-none ring-2 ring-background"
              >
                {badge > 99 ? '99+' : badge}
              </span>
            )}
          </span>
          <span className="max-w-full truncate px-0.5">{label}</span>
          {badge ? (
            <span className="sr-only">{badge === true ? badgeLabel : `${badge} ${badgeLabel}`}</span>
          ) : null}
        </>
      ),
    },
  })
  return <li className="min-w-0 flex-1">{item}</li>
}
