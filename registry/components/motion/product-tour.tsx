'use client'

import { XIcon } from '@phosphor-icons/react'
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface TourStop {
  /** A selector for the real element, such as `#new-invoice` or `[data-tour=search]`. Missing ones are skipped. */
  target: string
  title: string
  text: ReactNode
}

export interface ProductTourProps extends Omit<ComponentProps<'div'>, 'children'> {
  open: boolean
  /** `finished` is false when it was skipped. */
  onClose: (finished: boolean) => void
  stops: TourStop[]
  /** Space between the element and the edge of the light, in pixels. */
  room?: number
  doneLabel?: string
}

const seenKey = (name: string) => `tour:${name}`

/** Opens a tour by itself once per browser. Change the name when the tour changes enough to be shown again. */
export function useTourOnce(name: string) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    try {
      if (!localStorage.getItem(seenKey(name))) setOpen(true)
    } catch {
      // Storage is blocked. Better no tour than the same tour on every visit.
    }
  }, [name])
  const close = useCallback(() => {
    setOpen(false)
    try {
      localStorage.setItem(seenKey(name), '1')
    } catch {}
  }, [name])
  return { open, start: () => setOpen(true), close }
}

const visible = (stop: TourStop) => {
  const box = document.querySelector(stop.target)?.getBoundingClientRect()
  return !!box && box.width > 0 && box.height > 0
}

export function ProductTour({
  open,
  onClose,
  stops,
  room = 6,
  doneLabel = 'Done',
  className,
  ...props
}: ProductTourProps) {
  const id = useId()
  const shade = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const back = useRef<Element | null>(null)
  const [real, setReal] = useState<TourStop[]>([])
  const [at, setAt] = useState(0)
  const stop = open ? real[at] : undefined
  const last = at === real.length - 1

  const end = useCallback(
    (finished: boolean) => {
      onClose(finished)
      if (back.current instanceof HTMLElement) back.current.focus()
    },
    [onClose],
  )

  // Read once when it opens, so a new array from the parent does not send people back to the first stop.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useLayoutEffect(() => {
    if (!open) return
    back.current = document.activeElement
    const found = stops.filter(visible)
    setReal(found)
    setAt(0)
    if (found.length === 0) onClose(false)
  }, [open])

  // Follows the element through scrolling and resizing. Only a change of stop is animated.
  useLayoutEffect(() => {
    const target = stop && document.querySelector(stop.target)
    if (!target) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const now = target.getBoundingClientRect()
    if (now.top < 80 || now.bottom > innerHeight - 80)
      target.scrollIntoView({ block: 'center', behavior: 'instant' })
    let placed = ''

    const place = () => {
      const hole = shade.current
      const box = card.current
      if (!hole || !box) return
      const r = target.getBoundingClientRect()
      placed = `${r.x} ${r.y} ${r.width} ${innerWidth} ${innerHeight}`
      const inset = [r.top - room, innerWidth - r.right - room, innerHeight - r.bottom - room, r.left - room]
      hole.style.setProperty(
        'clip-path',
        // The outer rectangle and the hole, cut out by the even-odd rule..
        `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${corners(inset)})`,
      )
      const gap = 12
      const under = r.bottom + room + gap
      const fits = under + box.offsetHeight < innerHeight - gap
      const over = r.top - room - gap - box.offsetHeight
      const y = fits ? under : over > gap ? over : innerHeight - box.offsetHeight - gap
      const x = Math.max(gap, Math.min(r.left - room, innerWidth - box.offsetWidth - gap))
      box.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
    }

    const glide = !calm && shade.current?.style.clipPath
    for (const part of [shade.current, card.current])
      if (part) part.style.transitionDuration = glide ? '' : '0s'
    place()
    card.current?.focus({ preventScroll: true })

    const follow = () => {
      // The scroll event of our own scrolling comes late and would cut the movement short.
      const r = target.getBoundingClientRect()
      if (placed === `${r.x} ${r.y} ${r.width} ${innerWidth} ${innerHeight}`) return
      for (const part of [shade.current, card.current]) if (part) part.style.transitionDuration = '0s'
      place()
    }
    addEventListener('scroll', follow, { capture: true, passive: true })
    addEventListener('resize', follow)
    return () => {
      removeEventListener('scroll', follow, { capture: true })
      removeEventListener('resize', follow)
    }
  }, [stop, room])

  if (!stop) return null

  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions: a click beside the card must not take the focus from it
    <div
      data-slot="product-tour"
      onMouseDown={(e) => !card.current?.contains(e.target as Node) && e.preventDefault()}
      className={cn('fixed inset-0 z-50', className)}
      {...props}
    >
      <div
        ref={shade}
        aria-hidden="true"
        className="absolute inset-0 bg-overlay transition-[clip-path] duration-drawer ease-out"
      />
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') end(false)
          else if (e.key === 'ArrowRight' && !last) setAt(at + 1)
          else if (e.key === 'ArrowLeft' && at > 0) setAt(at - 1)
          else if (e.key === 'Tab') keepInside(e)
          else return
          e.stopPropagation()
        }}
        className="absolute top-0 left-0 grid w-[min(20rem,calc(100vw-1.5rem))] gap-1.5 rounded-xl bg-popover p-4 text-popover-foreground shadow-lg outline-none transition-transform duration-drawer ease-out"
      >
        <h2 id={`${id}-title`} className="pr-8 font-semibold">
          {stop.title}
        </h2>
        <div id={`${id}-text`} className="text-muted-foreground text-sm">
          {stop.text}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="mr-auto text-muted-foreground text-sm tabular-nums">
            {at + 1} of {real.length}
          </span>
          {at > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setAt(at - 1)}>
              Back
            </Button>
          )}
          <Button size="sm" onClick={() => (last ? end(true) : setAt(at + 1))}>
            {last ? doneLabel : 'Next'}
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Skip the tour"
          onClick={() => end(false)}
          className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
        >
          <XIcon />
        </Button>
      </div>
    </div>,
    document.body,
  )
}

/** A rectangle with slightly cut corners, always the same number of points, so any two can blend. */
function corners([top = 0, right = 0, bottom = 0, left = 0]: number[], cut = 5) {
  const [r, b] = [innerWidth - right, innerHeight - bottom]
  const points: [number, number][] = [
    [left + cut, top],
    [r - cut, top],
    [r - 1.5, top + 1.5],
    [r, top + cut],
    [r, b - cut],
    [r - 1.5, b - 1.5],
    [r - cut, b],
    [left + cut, b],
    [left + 1.5, b - 1.5],
    [left, b - cut],
    [left, top + cut],
    [left + 1.5, top + 1.5],
    [left + cut, top],
  ]
  return points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')
}

function keepInside(e: React.KeyboardEvent<HTMLDivElement>) {
  const stops = [...e.currentTarget.querySelectorAll<HTMLElement>('button, a[href], input')]
  const first = stops[0]
  const end = stops.at(-1)
  const now = document.activeElement
  if (e.shiftKey ? now === first || now === e.currentTarget : now === end) {
    e.preventDefault()
    ;(e.shiftKey ? end : first)?.focus()
  }
}
