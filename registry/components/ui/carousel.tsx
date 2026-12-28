'use client'

import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react'
import { Children, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface CarouselProps {
  /** What is in it: "Screenshots", "Rooms". */
  label: string
  /** One child is one slide. */
  children: ReactNode
  /** Width of a slide, such as `basis-full`, or `basis-4/5 sm:basis-1/2` to let the next one peek in. */
  slideClassName?: string
  /** A name for each slide, used by the dots. */
  slideLabels?: string[]
  className?: string
}

/** Slides in a row that snap into place. Moves only when the person moves it. */
export function Carousel({
  label,
  children,
  slideClassName = 'basis-full',
  slideLabels,
  className,
}: CarouselProps) {
  const view = useRef<HTMLUListElement>(null)
  const [now, setNow] = useState(0)
  const [ends, setEnds] = useState({ start: true, end: false })
  const slides = Children.toArray(children)

  const look = () => {
    const el = view.current
    if (!el) return
    const items = [...el.children] as HTMLElement[]
    // Right to left counts down from zero.
    const start = Math.abs(el.scrollLeft) <= 2
    const end = Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 2
    setEnds((old) => (old.start === start && old.end === end ? old : { start, end }))
    // Several slides can be in view at the end, so the last dot belongs to the end itself.
    if (end && !start) return setNow(items.length - 1)
    const left = (item: HTMLElement) =>
      Math.abs(item.offsetLeft - (items[0]?.offsetLeft ?? 0) - el.scrollLeft)
    setNow(items.reduce((best, item, i) => (left(item) < left(items[best] as HTMLElement) ? i : best), 0))
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: measures again when slides come or go
  useEffect(() => {
    const el = view.current
    if (!el) return
    look()
    const watch = new ResizeObserver(look)
    watch.observe(el)
    return () => watch.disconnect()
  }, [slides.length])

  const go = (index: number) => {
    const el = view.current
    const item = el?.children[Math.min(slides.length - 1, Math.max(0, index))] as HTMLElement | undefined
    const first = el?.children[0] as HTMLElement | undefined
    if (!el || !item || !first) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo?.({ left: item.offsetLeft - first.offsetLeft, behavior: calm ? 'instant' : 'smooth' })
  }

  // At the end several slides can be in view, so "before" is measured from the scroll position.
  const back = () => {
    const el = view.current
    const items = [...(el?.children ?? [])] as HTMLElement[]
    const first = items[0]
    if (!el || !first) return
    const from = Math.abs(el.scrollLeft) - first.offsetWidth / 2
    go(items.findLastIndex((item) => Math.abs(item.offsetLeft - first.offsetLeft) < from))
  }

  return (
    <section
      data-slot="carousel"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn('grid w-full min-w-0 gap-3', className)}
    >
      <ul
        ref={view}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
        tabIndex={0}
        aria-label={`${label}, ${slides.length} slides`}
        onScroll={look}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          const flip = getComputedStyle(event.currentTarget).direction === 'rtl'
          const move = {
            [flip ? 'ArrowRight' : 'ArrowLeft']: back,
            [flip ? 'ArrowLeft' : 'ArrowRight']: () => go(now + 1),
            Home: () => go(0),
            End: () => go(slides.length - 1),
          }[event.key]
          if (!move) return
          event.preventDefault()
          move()
        }}
        className="no-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-xl"
      >
        {slides.map((slide, i) => (
          <li
            key={i}
            aria-label={`${i + 1} of ${slides.length}`}
            className={cn('min-w-0 shrink-0 snap-start', slideClassName)}
          >
            {slide}
          </li>
        ))}
      </ul>
      {!(ends.start && ends.end) && slides.length > 1 && (
        <div className="flex items-center justify-between gap-3">
          <div className="-ml-2 flex min-w-0 flex-wrap items-center">
            {slides.map((_, i) => (
              // design-ok: a dot is far smaller than any Button
              <button
                key={i}
                type="button"
                aria-label={`Show ${slideLabels?.[i] ?? `slide ${i + 1}`}`}
                aria-current={i === now || undefined}
                onClick={() => go(i)}
                className="group/dot grid size-6 place-items-center rounded-sm pointer-coarse:size-11"
              >
                <span className="size-2 rounded-full bg-input transition-[background-color,scale] duration-quick group-hover/dot:bg-foreground group-aria-current/dot:scale-125 group-aria-current/dot:bg-active" />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-1.5">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous"
              disabled={ends.start}
              focusableWhenDisabled
              onClick={back}
            >
              <ArrowLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next"
              disabled={ends.end}
              focusableWhenDisabled
              onClick={() => go(now + 1)}
            >
              <ArrowRightIcon />
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
