'use client'

import { Dialog } from '@base-ui/react/dialog'
import { MinusIcon, PlusIcon, XIcon } from '@phosphor-icons/react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { type ComponentProps, type ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { exit, spring } from '@/lib/motion'

export interface ZoomImageProps extends Omit<ComponentProps<'button'>, 'children' | 'name' | 'ref'> {
  /** What the picture shows. Names the button and the window. */
  name: string
  /** The picture as it stands in the page. Show all of it, because a cropped one would jump. */
  children: ReactNode
  /** A larger file of the same picture, with the same proportions. */
  full?: ReactNode
  /** Stays readable under the large picture. */
  caption?: ReactNode
  /** How many times larger than the fitted size it can get. */
  most?: number
}

type Place = { x: number; y: number; s: number }
type Point = { x: number; y: number }

const REST: Place = { x: 0, y: 0, s: 1 }
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/**
 * The picture grows out of its place in the page and goes back into it. Wheel, pinch, drag, tap, the
 * plus, minus and arrow keys work inside. It can be turned round at any point of the way.
 */
export function ZoomImage({ name, children, full, caption, most = 5, className, ...props }: ZoomImageProps) {
  const thumb = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const wanted = useRef(false)
  const goal = useRef(REST)
  const fingers = useRef(new Map<number, Point>())
  const press = useRef<Point & { moved: boolean }>({ x: 0, y: 0, moved: false })
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [level, setLevel] = useState(1)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const s = useMotionValue(1)
  const veil = useMotionValue(0)
  const ghost = useMotionValue(1)
  const opacity = useTransform(() => Math.max(ghost.get(), veil.get()))

  /** Where the picture stands in the page, measured from the middle of the window. */
  const home = (w: number): Place => {
    const box = thumb.current?.getBoundingClientRect()
    if (!box) return REST
    return {
      x: box.left + box.width / 2 - innerWidth / 2,
      y: box.top + box.height / 2 - innerHeight / 2,
      s: box.width / w,
    }
  }

  const go = (to: Place, glide: boolean) => {
    goal.current = to
    if (glide && !calm()) {
      animate(x, to.x, spring.settle)
      animate(y, to.y, spring.settle)
      animate(s, to.s, spring.settle)
    } else {
      x.jump(to.x)
      y.jump(to.y)
      s.jump(to.s)
    }
  }

  const change = (next: boolean) => {
    wanted.current = next
    setOpen(next)
    if (next) {
      const box = thumb.current?.getBoundingClientRect()
      if (!shown && box) {
        const ratio = box.width / box.height
        const w = Math.min(innerWidth - 24, (innerHeight - 136) * ratio)
        setSize({ w, h: w / ratio })
        setShown(true)
      } else arrive()
      return
    }
    fingers.current.clear()
    const gone = () => !wanted.current && setShown(false)
    if (calm()) {
      animate(veil, 0, { ...exit, onComplete: gone })
      return
    }
    const back = { ...spring.settle, visualDuration: 0.28, bounce: 0 }
    const to = home(size.w)
    animate(veil, 0, exit)
    animate(x, to.x, back)
    animate(y, to.y, back)
    animate(s, to.s, { ...back, onComplete: gone })
  }

  const arrive = () => {
    setLevel(1)
    animate(veil, 1, { duration: 0.2 })
    go(REST, true)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once each time the window is put in the page
  useLayoutEffect(() => {
    if (!shown) return
    ghost.jump(calm() ? 0 : 1)
    if (!calm()) {
      const from = home(size.w)
      x.jump(from.x)
      y.jump(from.y)
      s.jump(from.s)
    }
    arrive()
  }, [shown])

  /** Keeps the edge of the picture from being pulled past the edge of the window. */
  const within = (to: Place): Place => {
    const wide = Math.max(0, (size.w * to.s - innerWidth) / 2 + 24)
    const high = Math.max(0, (size.h * to.s - innerHeight) / 2 + 72)
    const loose = to.s > 1
    return {
      x: loose ? Math.min(wide, Math.max(-wide, to.x)) : 0,
      y: loose ? Math.min(high, Math.max(-high, to.y)) : 0,
      s: to.s,
    }
  }

  const zoom = (factor: number, at: Point | null, glide: boolean) => {
    if (!wanted.current) return
    const now = glide ? goal.current : { x: x.get(), y: y.get(), s: s.get() }
    const to = Math.min(most, Math.max(1, now.s * factor))
    const k = to / now.s
    // The point under the finger or the pointer stays where it is.
    const [px, py] = at ? [at.x - innerWidth / 2, at.y - innerHeight / 2] : [0, 0]
    go(within({ x: px - (px - now.x) * k, y: py - (py - now.y) * k, s: to }), glide)
    setLevel(to)
  }

  const pan = (dx: number, dy: number, glide = false) => {
    const now = glide ? goal.current : { x: x.get(), y: y.get(), s: s.get() }
    go(within({ x: now.x + dx, y: now.y + dy, s: now.s }), glide)
  }

  const latest = useRef(zoom)
  useLayoutEffect(() => {
    latest.current = zoom
  })
  // Added by hand, because React listens to the wheel passively and the page behind could not be kept still.
  // As a ref and not in an effect, because the window comes into the page later than this component.
  const listen = useCallback((picture: HTMLDivElement | null) => {
    picture?.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        const step = Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.01 : 0.004)
        latest.current(Math.exp(-step), { x: e.clientX, y: e.clientY }, false)
      },
      { passive: false },
    )
  }, [])

  const move = (e: React.PointerEvent) => {
    const before = fingers.current.get(e.pointerId)
    if (!before) return
    const now = { x: e.clientX, y: e.clientY }
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1]
    fingers.current.set(e.pointerId, now)
    if (other) {
      press.current.moved = true
      const middle = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 }
      zoom(apart(now, other) / Math.max(1, apart(before, other)), middle, false)
      pan((now.x - before.x) / 2, (now.y - before.y) / 2)
    } else if (press.current.moved || apart(press.current, now) > 5) {
      press.current.moved = true
      pan(now.x - before.x, now.y - before.y)
    }
  }

  const lift = (e: React.PointerEvent) => {
    if (!fingers.current.delete(e.pointerId) || fingers.current.size > 0) return
    if (e.type !== 'pointerup' || press.current.moved) return
    const near = goal.current.s > 1.05
    zoom(near ? 1 / goal.current.s : Math.min(2.5, most), { x: e.clientX, y: e.clientY }, true)
  }

  const keys = (e: React.KeyboardEvent) => {
    const step = 80
    if (e.key === '+' || e.key === '=') zoom(1.5, null, true)
    else if (e.key === '-') zoom(1 / 1.5, null, true)
    else if (e.key === '0') zoom(1 / goal.current.s, null, true)
    else if (e.key === 'ArrowLeft') pan(step, 0, true)
    else if (e.key === 'ArrowRight') pan(-step, 0, true)
    else if (e.key === 'ArrowUp') pan(0, step, true)
    else if (e.key === 'ArrowDown') pan(0, -step, true)
    else return
    e.preventDefault()
  }

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Trigger
        ref={thumb}
        data-slot="zoom-image"
        aria-label={`Enlarge: ${name}`}
        className={cn('block w-full cursor-zoom-in rounded-md [&>*]:block [&>*]:w-full', className)}
        {...props}
      >
        <span className={cn(shown && 'invisible')}>{children}</span>
      </Dialog.Trigger>
      {shown && (
        <Dialog.Portal keepMounted>
          <motion.div
            aria-hidden="true"
            style={{ opacity: veil }}
            className="pointer-events-none fixed inset-0 z-50 bg-background"
          />
          {/* The way back is driven by Motion, so the window must not be hidden the moment it is closed. */}
          <Dialog.Viewport
            hidden={false}
            className="fixed inset-0 z-50 grid place-items-center overflow-clip overscroll-contain"
          >
            <Dialog.Popup
              ref={popup}
              initialFocus={popup}
              hidden={false}
              aria-label={name}
              data-slot="zoom-image-window"
              onKeyDown={keys}
              className="outline-none"
            >
              <motion.div
                ref={listen}
                style={{ x, y, scale: s, opacity, width: size.w, height: size.h }}
                onPointerDown={(e) => {
                  if (e.button !== 0) return
                  e.currentTarget.setPointerCapture(e.pointerId)
                  if (fingers.current.size === 0) press.current = { x: e.clientX, y: e.clientY, moved: false }
                  fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
                }}
                onPointerMove={move}
                onPointerUp={lift}
                onPointerCancel={lift}
                className={cn(
                  'touch-none select-none [&>*]:block [&>*]:size-full [&_img]:pointer-events-none',
                  level > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in',
                )}
              >
                {full ?? children}
              </motion.div>
              <motion.div
                style={{ opacity: veil }}
                className="fixed inset-x-3 bottom-3 z-10 flex items-center gap-1 rounded-lg bg-popover p-1.5 text-popover-foreground shadow-md sm:inset-x-auto sm:left-1/2 sm:max-w-[calc(100vw-1.5rem)] sm:-translate-x-1/2"
              >
                {caption && <p className="mr-auto min-w-0 px-2 text-sm sm:mr-3">{caption}</p>}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Smaller"
                  disabled={level <= 1}
                  focusableWhenDisabled
                  onClick={() => zoom(1 / 1.5, null, true)}
                >
                  <MinusIcon />
                </Button>
                <span className="w-[5ch] text-center text-sm tabular-nums" aria-live="polite">
                  {Math.round(level * 100)}%
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Larger"
                  disabled={level >= most}
                  focusableWhenDisabled
                  onClick={() => zoom(1.5, null, true)}
                >
                  <PlusIcon />
                </Button>
                <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close" />}>
                  <XIcon />
                </Dialog.Close>
              </motion.div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  )
}
