'use client'

import type { VariantProps } from 'class-variance-authority'
import { type ComponentProps, type ReactNode, useId } from 'react'
import { cn } from '@/lib/cn'
import { random, surface } from '@/lib/surface'

/*
 * The hatches of a section drawing, where each one means a material. All tiles are drawn at density 1
 * and scaled with the pattern, so lines stay one pixel wide.
 */
type Tile = {
  w: number
  h: number
  turn?: number
  draw: (at: (n: number) => number, seed: number) => ReactNode
}

const tiles = {
  /** General cut surface: single lines at 45 degrees. */
  plain: { w: 9, h: 9, turn: 45, draw: (at) => <path d={`M.5 0V${at(9)}`} /> },
  /** Steel: lines in pairs. */
  steel: { w: 14, h: 14, turn: 45, draw: (at) => <path d={`M.5 0V${at(14)}M${at(4) + 0.5} 0V${at(14)}`} /> },
  /** Masonry: a running bond. */
  brick: {
    w: 44,
    h: 28,
    draw: (at) => (
      <path
        d={`M0 .5H${at(44)}M0 ${at(14) + 0.5}H${at(44)}M.5 0V${at(14)}M${at(22) + 0.5} ${at(14)}V${at(28)}`}
      />
    ),
  },
  /** Soft insulation: one long folded line. */
  wool: {
    w: 16,
    h: 48,
    // The tile ends at the bottom of a fold, where the line runs flat, so the seam cannot be seen.
    draw: (at) => {
      const r = at(4)
      return (
        <path
          d={`M-.5 ${at(42)}a${r} ${r} 0 0 0 ${r} ${-r}V${at(10)}a${r} ${r} 0 0 1 ${r * 2} 0V${at(42) - r}a${r} ${r} 0 0 0 ${r} ${r}h1`}
        />
      )
    },
  },
  /** Earth: short strokes that change direction. */
  earth: {
    w: 36,
    h: 36,
    turn: 45,
    draw: (at) => (
      <path
        d={[4, 9, 14]
          .map((n) => {
            const a = at(n) + 0.5
            const b = at(n + 18) + 0.5
            return `M${at(1)} ${a}H${at(17)}M${b} ${at(1)}V${at(17)}M${a} ${at(19)}V${at(35)}M${at(19)} ${b}H${at(35)}`
          })
          .join('')}
      />
    ),
  },
  /** Concrete: sand and a few stones, scattered. */
  concrete: {
    w: 150,
    h: 150,
    draw: (at, seed) => {
      const next = random(seed)
      // One per cell with some freedom, so nothing touches and the tile has no holes.
      return Array.from({ length: 36 }, (_, i) => {
        const x = at((i % 6) * 25 + 6 + next() * 13)
        const y = at(Math.floor(i / 6) * 25 + 6 + next() * 13)
        if (i % 5 !== 2) return <circle key={i} cx={x} cy={y} r={0.9} fill="currentColor" stroke="none" />
        const r = at(4 + next() * 2)
        const a = next() * 6.28
        const tenth = (v: number) => Math.round(v * 10) / 10
        const p = [0, 2.2, 4.1].map(
          (t) => `${tenth(x + r * Math.cos(a + t))} ${tenth(y + r * Math.sin(a + t))}`,
        )
        return <path key={i} d={`M${p.join('L')}Z`} strokeLinejoin="round" />
      })
    },
  },
} satisfies Record<string, Tile>

export interface HatchingProps extends Omit<ComponentProps<'svg'>, 'children'>, VariantProps<typeof surface> {
  material?: keyof typeof tiles
  /** Above 1 is tighter, below 1 is more open. */
  density?: number
  /** Only concrete is scattered, so only concrete listens to it. */
  seed?: number
}

export function Hatching({
  material = 'plain',
  density = 1,
  seed = 1,
  tone,
  calm,
  className,
  ...props
}: HatchingProps) {
  const id = useId()
  const tile: Tile = tiles[material]
  // Whole pixels keep the lines sharp and the tiles without seams.
  const at = (n: number) => Math.round(n / density)
  return (
    <svg
      data-slot="hatching"
      aria-hidden="true"
      className={cn(surface({ tone, calm }), className)}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={at(tile.w)}
          height={at(tile.h)}
          patternUnits="userSpaceOnUse"
          patternTransform={tile.turn ? `rotate(${tile.turn})` : undefined}
        >
          <g fill="none" stroke="currentColor">
            {tile.draw(at, seed)}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
