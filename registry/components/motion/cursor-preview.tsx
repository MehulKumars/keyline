'use client'

import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'
import { enter, exit } from '@/lib/motion'

type Side = 'left' | 'right'
interface Preview {
  id: string
  node: ReactNode
}
interface Layer {
  /** No room beside the list, so each row carries its own picture. */
  inline: boolean
  show: (preview: Preview, y: number) => void
  hide: () => void
}

const Context = /* @__PURE__ */ createContext<Layer | null>(null)
const FOLLOW = { stiffness: 520, damping: 46, mass: 0.7 }
const EDGE = 8
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Whether something else stands in this strip. Boxes around the list and decoration do not count. */
function taken(list: Element, left: number, right: number, top: number, bottom: number) {
  for (let inside = list; inside.parentElement; inside = inside.parentElement)
    for (const other of inside.parentElement.children) {
      if (other === inside || other.getAttribute('aria-hidden') === 'true') continue
      const o = other.getBoundingClientRect()
      const seen = o.width > 0 && o.height > 0
      if (seen && o.left < right && o.right > left && o.top < bottom && o.bottom > top) return true
    }
  return false
}

/** The left edge of the free strip beside the list, first on the side that was asked for, or null. */
function freeStrip(list: Element, w: number, h: number, side: Side, gap: number) {
  const r = list.getBoundingClientRect()
  const right = r.right + gap
  const left = r.left - gap - w
  for (const x of side === 'right' ? [right, left] : [left, right]) {
    const fits = x >= EDGE && x + w <= document.documentElement.clientWidth - EDGE
    if (fits && !taken(list, x, x + w, r.top, Math.max(r.bottom, r.top + h))) return x
  }
  return null
}

export interface CursorPreviewProps extends Omit<ComponentProps<'ul'>, 'ref'> {
  /** Where the picture stands. It changes sides when there is no room. */
  side?: Side
  /** Pixels between the list and the picture. */
  gap?: number
  /** Size of the picture beside the list. */
  previewClassName?: string
}

/**
 * A list whose rows show their picture in the free space beside it, level with the pointer. It never covers
 * the list or anything next to it. With no free space on either side the pictures stand in the rows.
 */
export function CursorPreview({
  side = 'right',
  gap = 24,
  previewClassName,
  className,
  children,
  ...props
}: CursorPreviewProps) {
  // The server has no body to put the picture in.
  const [ready, setReady] = useState(false)
  const [inline, setInline] = useState(false)
  const [active, setActive] = useState<Preview | null>(null)
  const now = useRef<string | null>(null)
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined)
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const x = useMotionValue(0)
  const goal = useMotionValue(0)
  const y = useSpring(goal, FOLLOW)

  useLayoutEffect(() => {
    setReady(true)
    return () => clearTimeout(leaving.current)
  }, [])

  useLayoutEffect(() => {
    const [rows, picture] = [list.current, box.current]
    if (!ready || !rows || !picture) return
    let before = ''
    const observer = new ResizeObserver(() => {
      // Only widths. Pictures in the rows make the list higher, and that must not start it all over again.
      const widths = `${document.documentElement.clientWidth} ${rows.offsetWidth}`
      if (widths === before) return
      before = widths
      setInline(freeStrip(rows, picture.offsetWidth, picture.offsetHeight, side, gap) === null)
    })
    observer.observe(rows)
    observer.observe(document.documentElement)
    return () => observer.disconnect()
  }, [ready, side, gap])

  /** Puts the picture level with this height and says whether there is room for it. */
  const aim = useCallback(
    (at: number, jump: boolean) => {
      const [rows, picture] = [list.current, box.current]
      if (!rows || !picture) return false
      const h = picture.offsetHeight
      const strip = freeStrip(rows, picture.offsetWidth, h, side, gap)
      if (strip === null) return false
      const r = rows.getBoundingClientRect()
      const lowest = Math.min(Math.max(r.top, r.bottom - h), innerHeight - h - EDGE)
      const to = Math.max(r.top, EDGE, Math.min(lowest, at - h / 2))
      x.jump(strip)
      if (jump) {
        goal.jump(to)
        y.jump(to)
      } else goal.set(to)
      return true
    },
    [x, y, goal, side, gap],
  )

  const layer = useMemo<Layer>(
    () => ({
      inline,
      show: (preview, at) => {
        clearTimeout(leaving.current)
        if (inline || !aim(at, now.current === null || calm())) return
        now.current = preview.id
        setActive(preview)
      },
      // Going from row to row leaves one and enters the next, and the picture should glide and not start again.
      hide: () => {
        clearTimeout(leaving.current)
        leaving.current = setTimeout(() => {
          now.current = null
          setActive(null)
        }, 60)
      },
    }),
    [aim, inline],
  )

  return (
    <Context value={layer}>
      <ul
        ref={list}
        data-slot="cursor-preview"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' && now.current && !calm()) aim(e.clientY, false)
        }}
        className={cn('w-full', className)}
        {...props}
      >
        {children}
      </ul>
      {ready &&
        createPortal(
          <motion.div
            ref={box}
            aria-hidden="true"
            style={{ x, y }}
            className={cn(
              'pointer-events-none fixed top-0 left-0 z-40 grid aspect-4/3 w-60',
              previewClassName,
            )}
          >
            <AnimatePresence>
              {active && !inline && (
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: enter }}
                  exit={{ opacity: 0, transition: exit }}
                  className="overflow-clip rounded-lg bg-popover shadow-md [grid-area:1/1] [&>*]:size-full [&>*]:object-cover"
                >
                  {active.node}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>,
          document.body,
        )}
    </Context>
  )
}

export interface CursorPreviewItemProps extends ComponentProps<'a'> {
  href: string
  /** The picture. It only repeats what the row says, so it needs no text of its own. */
  preview: ReactNode
}

/** One row, and a link. Where nothing can hover, its picture stands in the row instead. */
export function CursorPreviewItem({ href, preview, className, children, ...props }: CursorPreviewItemProps) {
  const layer = use(Context)
  if (!layer) throw new Error('CursorPreviewItem must be inside CursorPreview')
  const id = useId()
  const middle = (row: HTMLElement) => {
    const r = row.getBoundingClientRect()
    return r.top + r.height / 2
  }
  return (
    <li data-slot="cursor-preview-item">
      <a
        href={href}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return
          layer.show({ id, node: preview }, calm() ? middle(e.currentTarget) : e.clientY)
        }}
        onPointerLeave={() => layer.hide()}
        onFocus={(e) =>
          e.currentTarget.matches(':focus-visible') &&
          layer.show({ id, node: preview }, middle(e.currentTarget))
        }
        onBlur={() => layer.hide()}
        className={cn(
          'flex items-center gap-4 border-border border-t py-4 transition-colors duration-quick hover:text-brand-text',
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            'hidden aspect-4/3 w-24 shrink-0 overflow-clip rounded-md [&>*]:size-full [&>*]:object-cover [@media(hover:none)]:block',
            layer.inline && 'block',
          )}
        >
          {preview}
        </span>
        <span className="min-w-0 flex-1">{children}</span>
      </a>
    </li>
  )
}
