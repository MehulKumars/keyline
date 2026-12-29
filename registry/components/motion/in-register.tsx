'use client'

import { type ComponentProps, type ElementType, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

/** How far each colour starts from its place, in ems, and how many degrees it stands askew. */
const PLATES = [
  { ink: 'text-brand', x: -0.16, y: 0.07, turn: -1.1, late: 0 },
  { ink: 'text-chart-2', x: 0.14, y: -0.08, turn: 0.8, late: 110 },
] as const

export interface InRegisterProps extends ComponentProps<'span'> {
  as?: ElementType
  /** Milliseconds from the first colour to the last. */
  duration?: number
  /** Milliseconds before it starts. */
  delay?: number
}

/**
 * A headline or a one-colour drawing arrives the way a printed sheet does: two loose colours slide over
 * each other, find their place, and the black goes on top. It happens once, when it comes into view.
 * Afterwards only the plain content is left on the page. Change the `key` to print it again.
 */
export function InRegister({
  as: Tag = 'span',
  duration = 900,
  delay = 0,
  className,
  children,
  ...props
}: InRegisterProps) {
  const root = useRef<HTMLElement>(null)
  const [printing, setPrinting] = useState(false)

  useLayoutEffect(() => {
    setPrinting('animate' in Element.prototype && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useLayoutEffect(() => {
    const box = root.current
    if (!printing || !box) return
    const [key, ...plates] = [...box.querySelectorAll<HTMLElement>('[data-plate]')]
    if (!key) return

    const moves = plates.map((plate, i) => {
      const p = PLATES[i] as (typeof PLATES)[number]
      const at = (much: number, opacity: number) => ({
        transform: `translate(${p.x * much}em, ${p.y * much}em) rotate(${p.turn * much}deg)`,
        opacity,
      })
      // It goes a little too far and comes back, as a hand on the setting wheel does.
      return plate.animate(
        [
          { ...at(1.7, 0), easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
          { ...at(1, 1), offset: 0.22, easing: 'cubic-bezier(0.65, 0, 0.25, 1)' },
          { ...at(-0.14, 1), offset: 0.74, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' },
          at(0, 1),
        ],
        { delay: delay + p.late, duration: duration - p.late, fill: 'both' },
      )
    })
    const black = key.animate(
      { opacity: [0, 1] },
      { delay: delay + duration * 0.62, duration: duration * 0.38, easing: 'ease-out', fill: 'both' },
    )
    const all = [...moves, black]
    for (const move of all) move.pause()
    black.onfinish = () => setPrinting(false)

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        for (const move of all) move.play()
      },
      { threshold: 0.4 },
    )
    seen.observe(box)
    return () => {
      seen.disconnect()
      for (const move of all) move.cancel()
    }
  }, [printing, duration, delay])

  return (
    <Tag
      ref={root}
      data-slot="in-register"
      className={cn(Tag === 'span' && 'inline-block', printing && 'relative isolate', className)}
      {...props}
    >
      <span data-plate className="block">
        {children}
      </span>
      {printing &&
        PLATES.map((plate) => (
          <span
            key={plate.ink}
            data-plate
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 -z-10 mix-blend-multiply dark:mix-blend-screen',
              plate.ink,
            )}
          >
            {children}
          </span>
        ))}
    </Tag>
  )
}
