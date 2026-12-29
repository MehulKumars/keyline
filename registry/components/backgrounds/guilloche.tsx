'use client'

import type { VariantProps } from 'class-variance-authority'
import { type ComponentProps, useEffect, useId, useMemo, useRef } from 'react'
import { cn } from '@/lib/cn'
import { random, surface } from '@/lib/surface'

export interface GuillocheProps extends Omit<ComponentProps<'svg'>, 'color'>, VariantProps<typeof surface> {
  /** Every number is another pattern, always the same one. Use one for each certificate or card. */
  seed?: number
  /** Where the middle of the rosette lies. */
  at?: 'center' | 'left' | 'right'
}

const COPIES = 18

/** One closed line that swings between two circles. Turned and repeated, it weaves itself. */
function thread(seed: number, layer: number) {
  const next = random(seed * 7 + layer)
  const waves = 5 + Math.floor(next() * 6) + layer * 3
  // A whole multiple, so that the last copy meets the first one and no joint shows.
  const small = waves * (2 + Math.floor(next() * 2))
  const middle = layer ? 118 : 214
  const swing = layer ? 62 : 92
  const depth = 0.22 + next() * 0.3
  const STEPS = 360
  let d = ''
  for (let i = 0; i <= STEPS; i++) {
    const a = (i / STEPS) * Math.PI * 2
    const r = middle + swing * (Math.sin(waves * a) * (1 - depth) + Math.sin(small * a + layer) * depth)
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
  }
  return { d: `${d}Z`, step: 360 / waves / COPIES }
}

/**
 * The woven rosette of a banknote or a share certificate. Two layers lie on each other and turn against
 * each other by a few degrees as the pointer crosses the page, so the weave shimmers. Still otherwise.
 */
export function Guilloche({ seed = 3, at = 'right', tone, calm, className, ...props }: GuillocheProps) {
  const root = useRef<SVGSVGElement>(null)
  const id = useId()
  const layers = useMemo(() => [thread(seed, 0), thread(seed, 1)], [seed])

  useEffect(() => {
    const svg = root.current
    const parent = svg?.parentElement
    if (!svg || !parent || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const parts = [...svg.querySelectorAll<SVGGElement>('[data-layer]')]
    let [now, goal, frame] = [0, 0, 0]
    const draw = () => {
      frame = 0
      now += (goal - now) * 0.08
      parts.forEach((part, i) => {
        part.style.rotate = `${(now * (i ? -9 : 5)).toFixed(3)}deg`
      })
      if (Math.abs(goal - now) > 0.001) frame = requestAnimationFrame(draw)
    }
    const aim = (to: number) => {
      goal = to
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const move = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect()
      aim(((e.clientX - r.left) / r.width) * 2 - 1)
    }
    const leave = () => aim(0)
    parent.addEventListener('pointermove', move)
    parent.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      parent.removeEventListener('pointermove', move)
      parent.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <svg
      ref={root}
      data-slot="guilloche"
      aria-hidden="true"
      // A little too large on purpose: the edge of the sheet cuts it, as it does on a real certificate.
      viewBox={{ left: '-170 -245 500 490', center: '-320 -245 640 490', right: '-330 -245 500 490' }[at]}
      preserveAspectRatio={`${{ left: 'xMin', center: 'xMid', right: 'xMax' }[at]}YMid meet`}
      className={cn(surface({ tone, calm }), 'overflow-visible fill-none', className)}
      {...props}
    >
      {layers.map((layer, l) => (
        <g key={l} data-layer>
          <path id={`${id}${l}`} d={layer.d} stroke="currentColor" strokeWidth="0.9" />
          {Array.from({ length: COPIES - 1 }, (_, i) => (
            <use key={i} href={`#${id}${l}`} transform={`rotate(${((i + 1) * layer.step).toFixed(3)})`} />
          ))}
        </g>
      ))}
    </svg>
  )
}
