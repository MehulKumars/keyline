'use client'

import { Toolbar } from '@base-ui/react/toolbar'
import { type MotionValue, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { cn } from '@/lib/cn'

/** Pixels. Both are layout sizes, so the neighbours make room. */
const REST = 44
const NEAR = 68
/** How many pixels away an item still notices the pointer. */
const REACH = 130

const Pointer = /* @__PURE__ */ createContext<MotionValue<number> | null>(null)

export interface DockProps extends Omit<Toolbar.Root.Props, 'className'> {
  className?: string
}

/**
 * A row of tools that grow under the pointer, so that small pictures can be told apart. One stop for Tab,
 * arrow keys move inside it, and the tool in focus grows as well. On touch it is a plain row.
 */
export function Dock({ className, children, ...props }: DockProps) {
  const pointer = useMotionValue(Number.POSITIVE_INFINITY)
  return (
    <Pointer value={pointer}>
      <Toolbar.Root
        data-slot="dock"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') pointer.set(e.clientX)
        }}
        onPointerLeave={() => pointer.set(Number.POSITIVE_INFINITY)}
        className={cn(
          'panel flex h-15 w-fit max-w-full items-end gap-1 p-2 sm:gap-2 [--outer-radius:var(--radius-xl)]',
          className,
        )}
        {...props}
      >
        {children}
      </Toolbar.Root>
    </Pointer>
  )
}

export interface DockItemProps extends Omit<Toolbar.Button.Props, 'className' | 'children'> {
  /** Its name. Seen above it on hover and focus, always there for screen readers. */
  label: string
  /** An icon or a picture. */
  children: ReactNode
  /** Marks the tool in use. */
  active?: boolean
  /** For a link: `render={<a href="/drafts" />}`. */
  render?: ReactElement
  className?: string
}

export function DockItem({ label, children, active, className, ...props }: DockItemProps) {
  const pointer = use(Pointer)
  if (!pointer) throw new Error('DockItem must be inside Dock')
  const box = useRef<HTMLDivElement>(null)
  const [still, setStill] = useState(true)
  useLayoutEffect(() => setStill(matchMedia('(prefers-reduced-motion: reduce)').matches), [])

  const goal = useTransform(pointer, (at) => {
    const r = box.current?.getBoundingClientRect()
    if (still || !r || !Number.isFinite(at)) return REST
    const far = Math.abs(at - (r.left + r.width / 2))
    return far > REACH ? REST : REST + (NEAR - REST) * ((Math.cos((far / REACH) * Math.PI) + 1) / 2)
  })
  const size = useSpring(goal, { stiffness: 420, damping: 32, mass: 0.35 })

  return (
    <motion.div
      ref={box}
      data-slot="dock-item"
      style={{ width: size, height: size }}
      className="group/dock relative shrink-0"
    >
      <Toolbar.Button
        aria-label={label}
        aria-pressed={active}
        onFocus={(e) => {
          const r = box.current?.getBoundingClientRect()
          if (r && e.currentTarget.matches(':focus-visible')) pointer.set(r.left + r.width / 2)
        }}
        onBlur={() => pointer.set(Number.POSITIVE_INFINITY)}
        className={cn(
          'grid size-full cursor-pointer place-items-center rounded-inner-2 bg-secondary text-secondary-foreground transition-colors duration-quick [&_svg]:size-1/2',
          'hover:bg-secondary-hover aria-pressed:bg-brand-soft aria-pressed:text-brand-text',
          className,
        )}
        {...props}
      >
        {children}
      </Toolbar.Button>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 font-medium text-background text-xs',
          'translate-y-1 opacity-0 transition-[opacity,translate] duration-quick ease-out',
          'group-hover/dock:translate-y-0 group-hover/dock:opacity-100',
          'group-has-focus-visible/dock:translate-y-0 group-has-focus-visible/dock:opacity-100 pointer-coarse:hidden',
        )}
      >
        {label}
      </span>
    </motion.div>
  )
}

export function DockSeparator({ className, ...props }: ComponentProps<'span'>) {
  return <span aria-hidden="true" className={cn('mx-1 h-11 w-px shrink-0 bg-border', className)} {...props} />
}
