'use client'

import type { Icon } from '@phosphor-icons/react'
import { type ComponentProps, type CSSProperties, type RefObject, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useScrolledAway } from '@/components/ui/tab-bar'
import { cn } from '@/lib/cn'

/** Pixels of the page that the on-screen keyboard covers right now. Zero without one. */
export function useKeyboardInset() {
  const [inset, setInset] = useState(0)
  useEffect(() => {
    const view = window.visualViewport
    if (!view) return
    const read = () => {
      const covered = window.innerHeight - view.height - view.offsetTop
      // Browser bars take less than this. Pinch zoom is not a keyboard either.
      setInset(view.scale === 1 && covered > 120 ? Math.round(covered) : 0)
    }
    read()
    view.addEventListener('resize', read)
    view.addEventListener('scroll', read)
    return () => {
      view.removeEventListener('resize', read)
      view.removeEventListener('scroll', read)
    }
  }, [])
  return inset
}

/** The one thing people come to this screen to do. Give the list under it `pb-28`, so its last row stays readable. */
export function Fab({
  className,
  icon: Glyph,
  label,
  scroller,
  aboveTabBar = false,
  style,
  ...props
}: Omit<ComponentProps<typeof Button>, 'children' | 'size'> & {
  icon: Icon
  /** What it does, as a verb and a noun: "Add a cost". Shown next to the icon until the person scrolls. */
  label: string
  /** The box that scrolls. When given, the words fold away on the way down and return on the way up. */
  scroller?: RefObject<HTMLElement | null>
  /** Leaves room for a TabBar. */
  aboveTabBar?: boolean
}) {
  const inset = useKeyboardInset()
  const small = useScrolledAway(scroller)
  return (
    <Button
      data-slot="fab"
      data-small={small || undefined}
      aria-label={label}
      style={{ ['--keyboard' as string]: `${inset}px`, ...style } as CSSProperties}
      className={cn(
        'group/fab fixed right-4 z-10 h-14 min-w-14 gap-0 rounded-xl px-4 text-base shadow-md has-[>svg:first-child]:pl-4 [&_svg]:size-6',
        'bottom-[calc(var(--fab-bar)+1rem+var(--safe-bottom,env(safe-area-inset-bottom,0px)))]',
        aboveTabBar ? '[--fab-bar:3.25rem]' : '[--fab-bar:0rem]',
        // The keyboard covers the tab bar and the home bar too, so only its own height counts.
        inset > 0 && 'bottom-[calc(var(--keyboard)+0.75rem)]',
        className,
      )}
      {...props}
    >
      <Glyph aria-hidden weight="bold" />
      <span className="grid grid-cols-[1fr] transition-[opacity] duration-quick ease-out group-data-small/fab:grid-cols-[0fr] group-data-small/fab:opacity-0">
        <span className="overflow-hidden whitespace-nowrap">
          <span className="pr-1 pl-2">{label}</span>
        </span>
      </span>
    </Button>
  )
}
