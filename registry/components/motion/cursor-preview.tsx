'use client'

import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'
import { enter, exit } from '@/lib/motion'

interface Preview {
  id: string
  node: ReactNode
}
interface Layer {
  show: (preview: Preview, at: { x: number; y: number }) => void
  hide: () => void
}

const Context = createContext<Layer | null>(null)
const FOLLOW = { stiffness: 520, damping: 46, mass: 0.7 }
const GAP = 24

export interface CursorPreviewProps extends Omit<ComponentProps<'ul'>, 'ref'> {
  /** Size of the picture beside the pointer. */
  previewClassName?: string
}

/** A list whose rows show their picture beside the pointer. Put `CursorPreviewItem`s inside. */
export function CursorPreview({ previewClassName, className, children, ...props }: CursorPreviewProps) {
  const [active, setActive] = useState<Preview | null>(null)
  // The server has no body to put the picture in.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const now = useRef<string | null>(null)
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined)
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, FOLLOW)
  const y = useSpring(py, FOLLOW)

  const aim = useCallback(
    (at: { x: number; y: number }, jump: boolean) => {
      const w = box.current?.offsetWidth ?? 240
      const h = box.current?.offsetHeight ?? 180
      // Names stand on the left of the rows. The picture keeps off them, or it would hide the next ones.
      const rows = list.current?.getBoundingClientRect()
      const beside = Math.max(at.x + GAP, rows ? rows.left + rows.width * 0.45 : 0)
      const to = {
        x: beside + w < innerWidth - 8 ? beside : Math.max(8, at.x - GAP - w),
        y: Math.min(innerHeight - h - 8, Math.max(8, at.y - h / 2)),
      }
      if (jump) {
        px.jump(to.x)
        py.jump(to.y)
        x.jump(to.x)
        y.jump(to.y)
      } else {
        px.set(to.x)
        py.set(to.y)
      }
    },
    [px, py, x, y],
  )

  const layer = useMemo<Layer>(
    () => ({
      show: (preview, at) => {
        clearTimeout(leaving.current)
        aim(at, now.current === null)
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
    [aim],
  )

  return (
    <Context value={layer}>
      <ul
        ref={list}
        data-slot="cursor-preview"
        onPointerMove={(e) => {
          const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
          if (e.pointerType === 'mouse' && now.current && !calm) aim({ x: e.clientX, y: e.clientY }, false)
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
              {active && (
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
  const beside = (row: HTMLElement) => {
    const r = row.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return (
    <li data-slot="cursor-preview-item">
      <a
        href={href}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return
          const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
          layer.show({ id, node: preview }, calm ? beside(e.currentTarget) : { x: e.clientX, y: e.clientY })
        }}
        onPointerLeave={() => layer.hide()}
        onFocus={(e) =>
          e.currentTarget.matches(':focus-visible') &&
          layer.show({ id, node: preview }, beside(e.currentTarget))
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
          className="hidden aspect-4/3 w-24 shrink-0 overflow-clip rounded-md [&>*]:size-full [&>*]:object-cover [@media(hover:none)]:block"
        >
          {preview}
        </span>
        <span className="min-w-0 flex-1">{children}</span>
      </a>
    </li>
  )
}
