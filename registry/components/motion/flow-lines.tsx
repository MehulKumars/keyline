'use client'

import { type ComponentProps, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface Flow {
  /** The `data-flow` of the element where it starts. */
  from: string
  to: string
  /** Seconds after the start. Give a later step a later time, and the drawing tells the order. */
  after?: number
}

export interface FlowLinesProps extends ComponentProps<'div'> {
  flows: Flow[]
  /** How often it is told when it comes into view. Then it rests, until somebody points at it. */
  rounds?: number
}

interface Drawn {
  key: string
  d: string
  length: number
  after: number
}

const CORNER = 12

/** Out of one side and into the other in straight lines with one round step, the way a fitter draws pipes. */
function pipe(a: DOMRect, b: DOMRect, o: DOMRect) {
  const across = Math.max(b.left - a.right, a.left - b.right)
  const down = Math.max(b.top - a.bottom, a.top - b.bottom)
  const mid = (r: DOMRect) => ({ x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top })
  const [s, e] = [mid(a), mid(b)]
  const flat = across >= down
  // Everything is worked out for a line that runs to the right, and turned for the other three.
  const [x1, x2] = flat
    ? b.left >= a.right
      ? [a.right - o.left, b.left - o.left]
      : [a.left - o.left, b.right - o.left]
    : b.top >= a.bottom
      ? [a.bottom - o.top, b.top - o.top]
      : [a.top - o.top, b.bottom - o.top]
  const [y1, y2] = flat ? [s.y, e.y] : [s.x, e.x]
  const p = (x: number, y: number) =>
    flat ? `${x.toFixed(1)} ${y.toFixed(1)}` : `${y.toFixed(1)} ${x.toFixed(1)}`
  const step = Math.abs(y2 - y1)
  if (step < 1.5) return { d: `M${p(x1, y1)}L${p(x2, y1)}`, length: Math.abs(x2 - x1) }
  const m = (x1 + x2) / 2
  const [sx, sy] = [Math.sign(x2 - x1) || 1, Math.sign(y2 - y1)]
  const r = Math.min(CORNER, step / 2, Math.abs(x2 - x1) / 2)
  return {
    d: `M${p(x1, y1)}L${p(m - sx * r, y1)}Q${p(m, y1)} ${p(m, y1 + sy * r)}L${p(m, y2 - sy * r)}Q${p(m, y2)} ${p(m + sx * r, y2)}L${p(x2, y2)}`,
    length: Math.abs(x2 - x1) + step - r * 0.86 * 2,
  }
}

/**
 * Lines between things on the page, and something that travels along them. Give the elements a `data-flow`
 * name and say what goes where. The lines follow when the layout changes, also when it becomes one column.
 * It is told a few times and then rests, so nothing keeps moving next to the text.
 */
export function FlowLines({ flows, rounds = 2, className, children, ...props }: FlowLinesProps) {
  const root = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<Drawn[]>([])
  const travellers = useRef(new Map<string, SVGPathElement>())
  const told = useRef(false)
  const wants = JSON.stringify(flows)
  const id = useId()

  useLayoutEffect(() => {
    const box = root.current
    if (!box) return
    const list = JSON.parse(wants) as Flow[]
    const find = (name: string) => box.querySelector<HTMLElement>(`[data-flow="${CSS.escape(name)}"]`)
    const measure = () => {
      const o = box.getBoundingClientRect()
      setLines(
        list.flatMap(({ from, to, after = 0 }) => {
          const [a, b] = [find(from), find(to)]
          if (!a || !b) return []
          return [
            { key: `${from} ${to}`, after, ...pipe(a.getBoundingClientRect(), b.getBoundingClientRect(), o) },
          ]
        }),
      )
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box)
    for (const { from, to } of list) for (const el of [find(from), find(to)]) if (el) watch.observe(el)
    return () => watch.disconnect()
  }, [wants])

  const last = Math.max(0, ...lines.map((l) => l.after)) + 1.1
  const tell = (times: number) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const line of lines) {
      const path = travellers.current.get(line.key)
      if (!path?.animate || path.getAnimations().some((a) => a.playState === 'running')) continue
      const drop = 28
      // A little further than the end, or its round cap would stay there as a dot.
      const way = line.length + drop + 4
      const start = line.after / last
      const stop = Math.min(1, start + 1 / last)
      path.animate(
        [
          { strokeDashoffset: drop, offset: 0 },
          { strokeDashoffset: drop, offset: start, easing: 'cubic-bezier(0.45, 0, 0.5, 1)' },
          { strokeDashoffset: drop - way, offset: stop },
          { strokeDashoffset: drop - way, offset: 1 },
        ],
        { duration: last * 1000, iterations: times },
      )
    }
  }

  useEffect(() => {
    const box = root.current
    if (!box || !lines.length || told.current) return
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        told.current = true
        tell(rounds)
      },
      { threshold: 0.5 },
    )
    seen.observe(box)
    return () => seen.disconnect()
  })

  return (
    <div
      ref={root}
      data-slot="flow-lines"
      onPointerEnter={() => tell(1)}
      className={cn('relative isolate', className)}
      {...props}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible fill-none"
      >
        {lines.map((line) => (
          <g key={`${id}${line.key}`}>
            <path d={line.d} className="stroke-border-strong" strokeWidth="1.5" />
            <path
              ref={(el) => {
                if (el) travellers.current.set(line.key, el)
                else travellers.current.delete(line.key)
              }}
              d={line.d}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`22 ${line.length + 60}`}
              strokeDashoffset={28}
              className="stroke-brand"
            />
          </g>
        ))}
      </svg>
      {children}
    </div>
  )
}
