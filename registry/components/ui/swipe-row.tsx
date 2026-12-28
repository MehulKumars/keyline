'use client'

import { DotsThreeIcon, type Icon } from '@phosphor-icons/react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export interface SwipeAction {
  /** One word, it has to fit under the icon: "Archive". */
  label: string
  icon: Icon
  tone?: 'default' | 'destructive'
  onSelect: () => void
}

const WIDTH = 80

export interface SwipeRowProps {
  /** Names the row for the menu button: "Voicemail from Ruth". */
  label: string
  /** One to three. The one used most comes last, nearest to the thumb. */
  actions: SwipeAction[]
  defaultOpen?: boolean
  children: ReactNode
  className?: string
}

/**
 * A row that slides aside to show its actions. The same actions sit in a menu at the end of the row,
 * because a swipe cannot be seen, and not everybody can make one.
 */
export function SwipeRow({ label, actions, defaultOpen = false, children, className }: SwipeRowProps) {
  const root = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const still = useReducedMotion()
  const [open, setOpen] = useState(defaultOpen)
  const reach = actions.length * WIDTH
  const x = useMotionValue(defaultOpen ? -reach : 0)

  function settle(next: boolean) {
    setOpen(next)
    animate(x, next ? -reach : 0, still ? { duration: 0 } : spring.settle)
  }

  // Touching anything else puts the row back, so only one is ever open.
  useEffect(() => {
    if (!open) return
    const away = (event: Event) => {
      if (root.current?.contains(event.target as Node)) return
      setOpen(false)
      animate(x, 0, still ? { duration: 0 } : spring.settle)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open, still, x])

  return (
    <div
      ref={root}
      data-slot="swipe-row"
      data-open={open || undefined}
      className={cn('relative overflow-hidden bg-background', className)}
    >
      <div inert={!open} className="absolute inset-y-0 right-0 flex">
        {actions.map(({ label: name, icon: Glyph, tone, onSelect }) => (
          // design-ok: fills the height of the row
          <button
            key={name}
            type="button"
            style={{ width: WIDTH }}
            onClick={() => {
              settle(false)
              onSelect()
            }}
            onKeyDown={(event) => event.key === 'Escape' && settle(false)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 px-1 font-medium text-xs -outline-offset-4',
              tone === 'destructive'
                ? 'bg-destructive text-destructive-foreground'
                : 'bg-secondary text-secondary-foreground',
            )}
          >
            <Glyph aria-hidden className="size-5" />
            <span className="max-w-full truncate">{name}</span>
          </button>
        ))}
      </div>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -reach, right: 0 }}
        dragElastic={{ left: 0.12, right: 0 }}
        dragMomentum={false}
        style={{ x }}
        onDragStart={() => {
          dragged.current = true
        }}
        onDragEnd={(_, { velocity }) => {
          // A quick flick decides by its direction, a slow drag by where it was let go.
          settle(Math.abs(velocity.x) > 300 ? velocity.x < 0 : x.get() < -reach / 2)
          setTimeout(() => {
            dragged.current = false
          })
        }}
        onClickCapture={(event) => {
          // The end of a drag must not open the row, and a tap on an open row only closes it.
          if (!dragged.current && !open) return
          event.preventDefault()
          event.stopPropagation()
          if (open && !dragged.current) settle(false)
        }}
        className="relative flex items-center gap-1 bg-background pr-2"
      >
        <div className="min-w-0 flex-1">{children}</div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${label}`} />}
            className="hit-area shrink-0 text-muted-foreground"
          >
            <DotsThreeIcon weight="bold" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {[...actions].reverse().map(({ label: name, icon: Glyph, tone, onSelect }) => (
              <DropdownMenuItem
                key={name}
                variant={tone === 'destructive' ? 'destructive' : undefined}
                onClick={onSelect}
              >
                <Glyph />
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </motion.div>
    </div>
  )
}
