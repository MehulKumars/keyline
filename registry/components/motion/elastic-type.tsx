'use client'

import { type ComponentProps, type ElementType, useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

export interface ElasticTypeProps extends Omit<ComponentProps<'span'>, 'children'> {
  children: string
  as?: ElementType
  /** The weight at rest and the weight right under the pointer. Both must exist in the typeface. */
  weights?: readonly [rest: number, under: number]
  /** How far the pointer reaches, in ems. */
  reach?: number
}

/**
 * A few large words whose letters grow heavier near the pointer. When they come into view the weight runs
 * through them once from left to right, so people without a mouse see it too. Every letter keeps its place,
 * so the line never gets longer. Needs a variable typeface, which all Kulfi UI themes have.
 */
export function ElasticType({
  children,
  as: Tag = 'span',
  weights = [350, 850],
  reach = 1.6,
  className,
  ...props
}: ElasticTypeProps) {
  const root = useRef<HTMLElement>(null)
  const [rest, under] = weights

  useEffect(() => {
    const box = root.current
    if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const letters = [...box.querySelectorAll<HTMLElement>('[data-letter]')]
    const now = letters.map(() => 0)
    let places: { x: number; y: number }[] = []
    let size = 16
    let frame = 0
    let pointer: { x: number; y: number } | null = null
    let runs = 0

    // Read once per approach. The letters keep their width, so this stays true until the page moves.
    const measure = () => {
      size = Number.parseFloat(getComputedStyle(box).fontSize) || 16
      places = letters.map((letter) => {
        const r = letter.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })
    }
    const draw = (time: number) => {
      frame = 0
      let busy = false
      const through = runs ? (time - runs) / 1100 : 1
      if (through >= 1) runs = 0
      letters.forEach((letter, i) => {
        const place = places[i]
        if (!place) return
        const far = pointer
          ? Math.hypot(place.x - pointer.x, (place.y - pointer.y) * 1.3) / (size * reach)
          : runs
            ? Math.abs(i / Math.max(1, letters.length - 1) - (through * 1.6 - 0.3)) / 0.22
            : 1
        const goal = far < 1 ? (Math.cos(far * Math.PI) + 1) / 2 : 0
        const was = now[i] ?? 0
        const next = Math.abs(goal - was) < 0.004 ? goal : was + (goal - was) * 0.2
        now[i] = next
        if (next !== was) letter.style.fontWeight = String(Math.round(rest + (under - rest) * next))
        if (next !== goal) busy = true
      })
      if (busy || runs) frame = requestAnimationFrame(draw)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const move = (e: PointerEvent) => {
      if (!pointer) measure()
      pointer = { x: e.clientX, y: e.clientY }
      wake()
    }
    const leave = () => {
      pointer = null
      wake()
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        measure()
        runs = performance.now()
        wake()
      },
      { threshold: 0.8 },
    )

    seen.observe(box)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', leave)
    box.addEventListener('pointercancel', leave)
    window.addEventListener('scroll', leave, { passive: true })
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      box.removeEventListener('pointercancel', leave)
      window.removeEventListener('scroll', leave)
      for (const letter of letters) letter.style.fontWeight = ''
    }
  }, [rest, under, reach])

  return (
    <Tag data-slot="elastic-type" ref={root} className={cn('cursor-default', className)} {...props}>
      {/* Letter by letter would be read out letter by letter. */}
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" style={{ fontWeight: rest }}>
        {children.split(' ').map((word, w, words) => (
          <span key={w}>
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, i) => (
                // The letter in its resting weight holds the place, the one that changes stands on top.
                <span key={i} className="relative inline-block">
                  <span className="invisible">{letter}</span>
                  <span data-letter className="absolute inset-0 flex justify-center">
                    {letter}
                  </span>
                </span>
              ))}
            </span>
            {w < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </Tag>
  )
}
