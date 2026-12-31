'use client'

import type { VariantProps } from 'class-variance-authority'
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import { useBox } from '@/hooks/use-box'
import { cn } from '@/lib/cn'
import { surface } from '@/lib/surface'

/*
 * The construction behind an icon. Circle, square and both rectangles have exactly the same area, which is
 * why they look equally heavy. With a circle of diameter D that gives a square of side √π/2 · D and
 * rectangles of D by π/4 · D, so the rectangles share their tangents with the circle.
 */
const SQUARE = Math.sqrt(Math.PI) / 2
const SHORT = Math.PI / 4

interface Drawing {
  shapes: ReactNode[]
  /** Distances from the centre where a line runs through, across and down. */
  down: number[]
  across: number[]
  diagonal: [number, number]
}

const box = (w: number, h: number, key: string) => (
  <rect key={key} x={-w / 2} y={-h / 2} width={w} height={h} pathLength={1} />
)

function shapesFor(d: number, density: number): Drawing {
  const edges = [d, SQUARE * d, SHORT * d].slice(0, density > 1 ? 3 : 1)
  return {
    shapes: [
      <circle key="circle" r={d / 2} pathLength={1} />,
      box(SQUARE * d, SQUARE * d, 'square'),
      box(SHORT * d, d, 'upright'),
      box(d, SHORT * d, 'flat'),
      ...(density > 2 ? [<circle key="inner" r={(d * SQUARE) / 4} pathLength={1} />] : []),
    ],
    down: edges.map((e) => e / 2),
    across: edges.map((e) => e / 2),
    diagonal: [1, 1],
  }
}

/** Guides for a real element: its edges, its corners and the circles its corners are cut from. */
function guidesFor(w: number, h: number, r: number): Drawing {
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const
  return {
    shapes:
      r > 2
        ? corners.map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x * (w / 2 - r)} cy={y * (h / 2 - r)} r={r} pathLength={1} />
          ))
        : [],
    down: r > 2 ? [w / 2, w / 2 - r] : [w / 2],
    across: r > 2 && r < h / 2 - 1 ? [h / 2, h / 2 - r] : [h / 2],
    diagonal: [w, h],
  }
}

/** One line drawn by a pen. Every path has a length of 1, so all of them arrive together. */
const pen = /* @__PURE__ */ cn(
  '*:[stroke-dasharray:1_1] *:transition-[stroke-dashoffset] *:duration-900 *:ease-in-out',
  '*:starting:[stroke-dashoffset:1] *:motion-reduce:transition-none',
)

export interface KeylinesProps extends Omit<ComponentProps<'div'>, 'children'>, VariantProps<typeof surface> {
  /**
   * An element to build around, such as a logo or a button. Its real edges and corners are measured. A part
   * that is about square gets the four equal shapes, everything else gets guides.
   */
  children?: ReactNode
  /** Diameter of the circle in pixels. Without it, about three quarters of the shorter side. */
  size?: number
  /** Where the centre is, in percent from the left and top. */
  at?: [number, number]
  /** 1 only the circle's tangents, 2 all tangents, 3 also diagonals and an inner circle. */
  density?: 1 | 2 | 3
  /** Draws itself once, in under a second. Turn it off when something else on the page has an entrance. */
  draw?: boolean
}

export function Keylines({
  children,
  size,
  at = [50, 50],
  density = 2,
  draw = true,
  tone,
  calm,
  className,
  ...props
}: KeylinesProps) {
  const field = useRef<HTMLDivElement>(null)
  const subject = useRef<HTMLDivElement>(null)
  const room = useBox(field)
  const child = useBox(subject)

  // The pen is put away afterwards, so nothing is left to animate when the page is scrolled or resized.
  const [drawing, setDrawing] = useState(draw)
  const ready = !!room?.width
  useEffect(() => {
    if (!ready) return
    const done = setTimeout(() => setDrawing(false), 1300)
    return () => clearTimeout(done)
  }, [ready])

  const square = child && Math.abs(Math.log(child.width / (child.height || 1))) < 0.2
  const d = size ?? (child ? child.width / SQUARE : Math.min(room?.width ?? 0, room?.height ?? 0) * 0.76)
  const plan = child && !square ? guidesFor(child.width, child.height, child.radius) : shapesFor(d, density)

  const layer = (content: (far: number) => ReactNode, front?: boolean) => {
    if (!room?.width) return null
    // Half pixels, or a one pixel line is drawn as two pale ones.
    const x = Math.round((room.width * (child ? 50 : at[0])) / 100) + 0.5
    const y = Math.round((room.height * (child ? 50 : at[1])) / 100) + 0.5
    return (
      <svg
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        className={cn('absolute inset-0 size-full', front && cn(surface({ tone, calm }), 'z-10'))}
      >
        <g transform={`translate(${x} ${y})`}>{content(room.width + room.height)}</g>
      </svg>
    )
  }

  const guides = (far: number) => {
    const [dx, dy] = plan.diagonal
    const long = far / Math.hypot(dx, dy)
    const both = (list: number[]) => [...new Set(list.flatMap((n) => [-Math.round(n), Math.round(n)]))]
    return (
      <>
        <path
          d={`M0 0H${far}M0 0H${-far}M0 0V${far}M0 0V${-far}`}
          strokeDasharray="14 4 2 4"
          className="opacity-80"
        />
        <g className={cn('opacity-60', drawing && pen)}>
          {both(plan.down).map((x) => (
            <path key={`x${x}`} d={`M${x} ${-far}V${far}`} pathLength={1} />
          ))}
          {both(plan.across).map((y) => (
            <path key={`y${y}`} d={`M${-far} ${y}H${far}`} pathLength={1} />
          ))}
          {(density > 2 || (child && !square)) && (
            <>
              <path d={`M${-dx * long} ${-dy * long}L${dx * long} ${dy * long}`} pathLength={1} />
              <path d={`M${-dx * long} ${dy * long}L${dx * long} ${-dy * long}`} pathLength={1} />
            </>
          )}
        </g>
      </>
    )
  }
  const shapes = () => (
    <g className={cn(drawing && [pen, '*:delay-150'])} strokeWidth={1.25}>
      {plan.shapes}
    </g>
  )

  const lines = (
    <div
      ref={field}
      aria-hidden="true"
      data-slot="keylines"
      className={cn(surface({ tone, calm }), !children && className)}
      {...(!children && props)}
    >
      {layer(guides)}
      {!children && layer(shapes)}
    </div>
  )
  if (!children) return lines
  return (
    <div className={cn('relative isolate grid place-items-center overflow-clip', className)} {...props}>
      {lines}
      <Subject into={subject}>{children}</Subject>
      {/* The shapes go over the element, so its corners can be compared with their circles. */}
      {child && layer(shapes, true)}
    </div>
  )
}

/** Finds the element inside, because its corners are what counts, not those of a wrapper. */
function Subject({ into, children }: { into: React.RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return (
    <div
      className="contents"
      ref={(el) => {
        into.current = (el?.firstElementChild as HTMLDivElement) ?? null
      }}
    >
      {children}
    </div>
  )
}
