'use client'

import type { VariantProps } from 'class-variance-authority'
import { type ComponentProps, useMemo } from 'react'
import { cn } from '@/lib/cn'
import { random, surface } from '@/lib/surface'

const WIDTH = 1200
const HEIGHT = 800
const CELL = 16

/** Smooth hills: gradient noise in three sizes. */
function terrain(seed: number) {
  const next = random(seed)
  const N = 64
  const slopes = Array.from({ length: N * N }, () => {
    const a = next() * Math.PI * 2
    return [Math.cos(a), Math.sin(a)] as const
  })
  const soft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const noise = (x: number, y: number) => {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = x - ix
    const fy = y - iy
    const corner = (cx: number, cy: number) => {
      const [gx, gy] = slopes[((iy + cy + N) % N) * N + ((ix + cx + N) % N)] as readonly [number, number]
      return gx * (fx - cx) + gy * (fy - cy)
    }
    const u = soft(fx)
    const top = corner(0, 0) + u * (corner(1, 0) - corner(0, 0))
    const bottom = corner(0, 1) + u * (corner(1, 1) - corner(0, 1))
    return top + soft(fy) * (bottom - top)
  }
  return (x: number, y: number) =>
    noise(x / 420 + 3, y / 420 + 3) + noise(x / 190 + 9, y / 190 + 9) * 0.32 + noise(x / 90, y / 90) * 0.04
}

/** Walks along each height and returns whole lines, not loose pieces, so they can be dashed or drawn. */
function trace(height: Float64Array, cols: number, rows: number, level: number) {
  const at = (c: number, r: number) => height[r * cols + c] as number
  const points = new Map<number, [number, number]>()
  const links = new Map<number, number[]>()
  const cross = (c: number, r: number, down: boolean) => {
    const id = (r * cols + c) * 2 + (down ? 1 : 0)
    if (!points.has(id)) {
      const a = at(c, r)
      const b = down ? at(c, r + 1) : at(c + 1, r)
      const t = (level - a) / (b - a)
      points.set(id, [(c + (down ? 0 : t)) * CELL, (r + (down ? t : 0)) * CELL])
    }
    return id
  }
  const join = (a: number, b: number) => {
    links.set(a, [...(links.get(a) ?? []), b])
    links.set(b, [...(links.get(b) ?? []), a])
  }
  for (let r = 0; r < rows - 1; r++)
    for (let c = 0; c < cols - 1; c++) {
      const tl = at(c, r) > level
      const tr = at(c + 1, r) > level
      const br = at(c + 1, r + 1) > level
      const bl = at(c, r + 1) > level
      const hits: number[] = []
      if (tl !== tr) hits.push(cross(c, r, false))
      if (tr !== br) hits.push(cross(c + 1, r, true))
      if (br !== bl) hits.push(cross(c, r + 1, false))
      if (bl !== tl) hits.push(cross(c, r, true))
      if (hits.length === 2) join(hits[0] as number, hits[1] as number)
      else if (hits.length === 4) {
        // A saddle: two lines pass each other. The middle decides which side they keep to.
        const middle = (at(c, r) + at(c + 1, r) + at(c + 1, r + 1) + at(c, r + 1)) / 4 > level
        const [t, rt, b, l] = hits as [number, number, number, number]
        if (middle === tl) {
          join(t, rt)
          join(b, l)
        } else {
          join(t, l)
          join(b, rt)
        }
      }
    }

  const seen = new Set<number>()
  const lines: { points: [number, number][]; closed: boolean }[] = []
  const walk = (start: number) => {
    const ids = [start]
    seen.add(start)
    for (;;) {
      const next = links.get(ids[ids.length - 1] as number)?.find((n) => !seen.has(n))
      if (next === undefined) break
      seen.add(next)
      ids.push(next)
    }
    const closed = ids.length > 2 && !!links.get(ids[ids.length - 1] as number)?.includes(start)
    lines.push({ points: ids.map((id) => points.get(id) as [number, number]), closed })
  }
  // Open lines first, from their ends at the border.
  for (const [id, next] of links) if (next.length === 1 && !seen.has(id)) walk(id)
  for (const id of links.keys()) if (!seen.has(id)) walk(id)
  return lines
}

function toPath({ points, closed }: { points: [number, number][]; closed: boolean }) {
  const n = (v: number) => Math.round(v * 10) / 10
  const mid = (a: [number, number], b: [number, number]) => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`
  const p = closed ? [...points, points[0] as [number, number], points[1] as [number, number]] : points
  let d = closed
    ? `M${mid(p[0] as [number, number], p[1] as [number, number])}`
    : `M${n(p[0]?.[0] ?? 0)} ${n(p[0]?.[1] ?? 0)}`
  for (let i = 1; i < p.length - 1; i++) {
    const here = p[i] as [number, number]
    d += `Q${n(here[0])} ${n(here[1])} ${mid(here, p[i + 1] as [number, number])}`
  }
  const end = p[p.length - 1] as [number, number]
  return closed ? `${d}Z` : `${d}L${n(end[0])} ${n(end[1])}`
}

export interface ContoursProps extends Omit<ComponentProps<'svg'>, 'children'>, VariantProps<typeof surface> {
  /** Number of height steps. 10 is open country, 24 is steep. */
  density?: number
  /** Another number, another landscape. */
  seed?: number
}

/** Height lines like on a walking map. Every fifth is heavier, as on a real one. */
export function Contours({ density = 15, seed = 7, tone, calm, className, ...props }: ContoursProps) {
  const [fine, bold] = useMemo(() => {
    const cols = WIDTH / CELL + 1
    const rows = HEIGHT / CELL + 1
    const field = terrain(seed)
    const height = Float64Array.from({ length: cols * rows }, (_, i) =>
      field((i % cols) * CELL, Math.floor(i / cols) * CELL),
    )
    const out: [string, string] = ['', '']
    const low = -0.62
    for (let i = 0; i <= density; i++) {
      // The tiny offset keeps a level from hitting a grid point exactly.
      const level = low + (i / density) * -low * 2 + 1e-7
      const d = trace(height, cols, rows, level)
        .filter((l) => l.points.length > 5)
        .map(toPath)
        .join('')
      out[i % 5 === 0 ? 1 : 0] += d
    }
    return out
  }, [density, seed])

  return (
    <svg
      data-slot="contours"
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      className={cn(surface({ tone, calm }), className)}
      {...props}
    >
      <path d={fine} vectorEffect="non-scaling-stroke" className="opacity-60" />
      <path d={bold} vectorEffect="non-scaling-stroke" strokeWidth={1.5} />
    </svg>
  )
}
