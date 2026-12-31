'use client'

import { type ComponentProps, type ReactNode, useId } from 'react'
import { cn } from '@/lib/cn'

/*
 * Six surfaces people have laid, woven or knitted for a long time. Each repeats without a seam, and the
 * sums are in the tile: every line that leaves on one side comes in on the other.
 */
interface Tile {
  w: number
  h: number
  turn?: number
  draw: ReactNode
}

/** The second colour of a pattern is the line colour, thinned. */
const PALE = 0.4
const WOOD = 12
const four = [0, 1, 2, 3]

const tiles = {
  /** Roof: rows of round shingles, each row half a shingle further. */
  shingles: {
    w: 32,
    h: 32,
    draw: (
      <path d="M-16-16a16 16 0 0 0 32 0M16-16a16 16 0 0 0 32 0M0 0a16 16 0 0 0 32 0M-16 16a16 16 0 0 0 32 0M16 16a16 16 0 0 0 32 0" />
    ),
  },
  /** Floor: herringbone. The blocks that run across are the darker wood. */
  parquet: {
    w: WOOD * 4,
    h: WOOD * 4,
    turn: 45,
    draw: four.flatMap((i) =>
      [0, -4].flatMap((back) => [
        <rect key={`a${i}${back}`} x={(i + back) * WOOD} y={i * WOOD} width={WOOD * 2} height={WOOD} />,
        <rect
          key={`b${i}${back}`}
          x={i * WOOD}
          y={(((i + 1) % 4) + back) * WOOD}
          width={WOOD}
          height={WOOD * 2}
          fill="currentColor"
          fillOpacity={PALE}
        />,
      ]),
    ),
  },
  /** Basket: three canes over, three canes under. */
  basket: {
    w: 48,
    h: 48,
    draw: (
      <path d="M2 4h20M2 12h20M2 20h20M26 28h20M26 36h20M26 44h20M28 2v20M36 2v20M44 2v20M4 26v20M12 26v20M20 26v20" />
    ),
  },
  /** Kitchen floor: one tile with a quarter circle, laid in four directions. */
  quarters: {
    w: 56,
    h: 56,
    draw: (
      <path
        d="M0 0h28a28 28 0 0 1-28 28zM28 28V0a28 28 0 0 1 28 28zM28 56H0a28 28 0 0 1 28-28zM56 56H28a28 28 0 0 1 28-28z"
        fill="currentColor"
        fillOpacity={PALE}
        stroke="none"
      />
    ),
  },
  /** Jumper: plain knitting, two loops to a stitch. */
  knit: {
    w: 28,
    h: 14,
    draw: [0, -14].map((up) => (
      <path
        key={up}
        d="M3 1.5c0 4 10 6 10 11V21c0-5.5-10-7-10-11zM25 1.5c0 4-10 6-10 11V21c0-5.5 10-7 10-11z"
        transform={`translate(0 ${up})`}
        fill="currentColor"
        fillOpacity={PALE}
        strokeLinejoin="round"
      />
    )),
  },
  /** Pavement: six sided stones. Every second row is darker. */
  paving: {
    w: 27.71,
    h: 48,
    draw: (
      <>
        <path d="M13.86 0 27.71 8v16l-13.85 8L0 24V8z" fill="currentColor" fillOpacity={PALE} />
        <path d="M13.86 32v16" />
      </>
    ),
  },
} satisfies Record<string, Tile>

const TONE = {
  quiet: 'bg-sunken text-border-strong',
  soft: 'bg-brand-soft text-brand-line',
  brand: 'bg-brand text-brand-foreground/30',
} as const

export type Pattern = keyof typeof tiles
export const patterns = /* @__PURE__ */ Object.keys(tiles) as Pattern[]

export interface PatternTilesProps extends Omit<ComponentProps<'svg'>, 'children'> {
  pattern?: Pattern
  /** Quiet for lists of many covers, soft for a few, brand for one. */
  tone?: keyof typeof TONE
  /** 1 suits a card. Use 2 for a page head and 0.5 for a thumbnail. Lines stay the same width. */
  size?: number
}

export function PatternTiles({
  pattern = 'shingles',
  tone = 'quiet',
  size = 1,
  className,
  ...props
}: PatternTilesProps) {
  const id = useId()
  const tile: Tile = tiles[pattern]
  return (
    <svg
      data-slot="pattern-tiles"
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 -z-10 size-full', TONE[tone], className)}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={tile.w}
          height={tile.h}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${size}) rotate(${tile.turn ?? 0})`}
        >
          <g fill="none" stroke="currentColor" strokeWidth={1.5 / size} strokeLinecap="round">
            {tile.draw}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
