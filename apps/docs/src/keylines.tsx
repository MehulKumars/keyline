import { RulerIcon } from '@phosphor-icons/react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { agreements, type Box, boxOf, collect, type Guide, matches, partAt } from './lib/measure'
import { useLook } from './lib/theme'

/** `on` is the switch. `moment` is the short look the home page gives without being asked. */
const OFF = { on: false, moment: false }
let state = OFF
const listeners = new Set<() => void>()
const change = (next: Partial<typeof state>) => {
  state = { ...state, ...next }
  for (const tell of listeners) tell()
}
const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
const useKeylines = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => OFF,
  )

let timer = 0
export function showForAMoment(ms: number) {
  clearTimeout(timer)
  change({ moment: true })
  timer = window.setTimeout(() => change({ moment: false }), ms)
  return () => {
    clearTimeout(timer)
    change({ moment: false })
  }
}

export const toggleKeylines = () => change({ on: !state.on, moment: false })

/** The switch in the header. The K key does the same. */
export function KeylinesSwitch() {
  const { on } = useKeylines()
  return (
    <Button
      variant={on ? 'soft' : 'ghost'}
      aria-pressed={on}
      aria-label="Show the guide lines"
      aria-keyshortcuts="K"
      title="Show what lines up with what (K)"
      onClick={toggleKeylines}
      className="max-sm:hidden max-lg:w-control-md max-lg:px-0"
    >
      <RulerIcon />
      <span className="max-lg:hidden">Guide lines</span>
    </Button>
  )
}

type Drawing =
  { kind: 'all'; x: Guide[]; y: Guide[] } | { kind: 'one'; box: Box; like: ReturnType<typeof matches> }

const px = (v: number) => String(Math.round(v * 10) / 10)
const snap = (v: number) => Math.round(v) + 0.5

function draw(pointed: Element | null): Drawing {
  const boxes = collect()
  if (pointed?.isConnected) {
    const box = boxOf(pointed)
    return { kind: 'one', box, like: matches(box, boxes) }
  }
  return { kind: 'all', ...agreements(boxes) }
}

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
      {children}
    </text>
  )
}

function Lines({ drawing }: { drawing: Drawing }) {
  const w = innerWidth
  const h = innerHeight
  if (drawing.kind === 'one') {
    const { box, like } = drawing
    const tag = `${px(box.right - box.left)} × ${px(box.bottom - box.top)}`
    const above = box.top > 84
    return (
      <>
        <g className="stroke-brand-text opacity-45">
          <path d={`M${snap(box.left)} 0V${h}M${snap(box.right - 1)} 0V${h}`} />
          <path d={`M0 ${snap(box.top)}H${w}M0 ${snap(box.bottom - 1)}H${w}`} />
          {box.base !== null && <path d={`M0 ${snap(box.base)}H${w}`} strokeDasharray="2 3" />}
        </g>
        <g className="stroke-brand-text">
          {like.left.map((b, i) => (
            <path key={`l${i}`} d={`M${snap(b.left)} ${b.top}V${b.bottom}`} />
          ))}
          {like.right.map((b, i) => (
            <path key={`r${i}`} d={`M${snap(b.right - 1)} ${b.top}V${b.bottom}`} />
          ))}
          {like.base.map((b, i) => (
            <path key={`b${i}`} d={`M${b.left} ${snap(b.base as number)}H${b.right}`} />
          ))}
        </g>
        <g className="fill-brand-text stroke-background">
          <Label x={(box.left + box.right) / 2} y={above ? box.top - 8 : box.bottom + 18}>
            {tag}
          </Label>
        </g>
      </>
    )
  }
  const { x, y } = drawing
  return (
    <>
      <g className="stroke-brand-text opacity-45">
        {x.map((g) => (
          <path
            key={g.at}
            d={`M${snap(g.at - (g.boxes[0] && Math.abs(g.boxes[0].right - g.at) < 1 ? 1 : 0))} 0V${h}`}
          />
        ))}
        {y.map((g) => (
          <path key={g.at} d={`M0 ${snap(g.at)}H${w}`} />
        ))}
      </g>
      <g className="fill-brand-text stroke-background">
        {x.slice(1).map((g, i) => {
          const from = (x[i] as Guide).at
          return (
            <Label key={g.at} x={(from + g.at) / 2} y={76}>
              {px(g.at - from)}
            </Label>
          )
        })}
        {/* On a phone there is no margin to write these in. */}
        {w > 900 &&
          y.slice(1).map((g, i) => {
            const from = (y[i] as Guide).at
            return (
              <Label key={g.at} x={w - 28} y={(from + g.at) / 2 + 4}>
                {px(g.at - from)}
              </Label>
            )
          })}
      </g>
    </>
  )
}

/**
 * Draws the lines the parts on screen agree on, across the whole page, with the distance between
 * them in px. Point at a part, or move focus to it, to see its own edges and what shares them.
 */
export function Keylines() {
  const { on, moment } = useKeylines()
  const look = useLook()
  const { pathname } = useLocation()
  const [drawing, setDrawing] = useState<Drawing | null>(null)
  const active = on || moment

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      const busy = 'input, textarea, select, [contenteditable], [role=menu], [role=listbox], [role=combobox]'
      if ((e.target as Element).closest?.(busy)) return
      toggleKeylines()
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])

  // Theme and page are listed because a change of either moves every edge.
  useEffect(() => {
    if (!active) return
    let frame = 0
    let pointed: Element | null = null
    const again = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setDrawing(draw(pointed)))
    }
    const point = (e: Event) => {
      const next = on ? partAt(e.target as Element) : null
      if (next === pointed) return
      pointed = next?.closest('#main') ? next : null
      again()
    }
    again()
    const size = new ResizeObserver(again)
    size.observe(document.body)
    for (const el of document.querySelectorAll('#main *')) if (el.matches('[data-slot]')) size.observe(el)
    document.fonts.addEventListener('loadingdone', again)
    addEventListener('scroll', again, { passive: true, capture: true })
    addEventListener('resize', again)
    document.addEventListener('pointerover', point)
    document.addEventListener('focusin', point)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      document.fonts.removeEventListener('loadingdone', again)
      removeEventListener('scroll', again, { capture: true })
      removeEventListener('resize', again)
      document.removeEventListener('pointerover', point)
      document.removeEventListener('focusin', point)
    }
  }, [active, on, look, pathname])

  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      shapeRendering="crispEdges"
      className={cn(
        'pointer-events-none fixed inset-0 z-10 fill-none font-medium text-xs tabular-nums transition-opacity duration-drawer ease-out',
        active ? 'opacity-100' : 'opacity-0',
      )}
    >
      {drawing && <Lines drawing={drawing} />}
    </svg>
  )
}
