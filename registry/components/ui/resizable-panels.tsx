'use client'

import {
  Children,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { cn } from '@/lib/cn'

export interface ResizablePanelsProps extends Omit<ComponentProps<'div'>, 'children' | 'onResize'> {
  /** Exactly two: the panel that has a size, and the one that takes the rest. Nest for more. */
  children: [ReactNode, ReactNode]
  /** Names the handle, such as "Width of the file list". */
  label: string
  orientation?: 'horizontal' | 'vertical'
  /** Share of the first panel, in percent. */
  defaultSize?: number
  min?: number
  max?: number
  /** Dragging well below `min`, or Enter on the handle, folds the first panel away. */
  collapsible?: boolean
  /** Keeps the size in localStorage under this name. */
  storageKey?: string
  onSizeChange?: (size: number) => void
}

const read = (key?: string) => {
  try {
    const saved = key ? localStorage.getItem(`panels:${key}`) : null
    return saved === null ? null : Number(saved)
  } catch {
    return null
  }
}

/** Two panels with a line between them that can be dragged or moved with the arrow keys. */
export function ResizablePanels({
  children,
  label,
  orientation = 'horizontal',
  defaultSize = 30,
  min = 15,
  max = 70,
  collapsible = false,
  storageKey,
  onSizeChange,
  className,
  ...props
}: ResizablePanelsProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(defaultSize)
  const [dragging, setDragging] = useState(false)
  /** Where a folded panel opens to again. */
  const open = useRef(defaultSize)
  const across = orientation === 'horizontal'
  const [first, second] = Children.toArray(children)

  // Read after the first paint, because the server does not know what was saved.
  useEffect(() => {
    const saved = read(storageKey)
    if (saved === null || Number.isNaN(saved)) return
    setSize(saved === 0 && collapsible ? 0 : Math.min(max, Math.max(min, saved)))
  }, [storageKey, min, max, collapsible])

  function change(wanted: number) {
    const next = collapsible && wanted < min / 2 ? 0 : Math.min(max, Math.max(min, wanted))
    const rounded = Math.round(next * 10) / 10
    if (rounded > 0) open.current = rounded
    setSize(rounded)
    onSizeChange?.(rounded)
    try {
      if (storageKey) localStorage.setItem(`panels:${storageKey}`, String(rounded))
    } catch {
      // Private windows can refuse. The panels still work.
    }
  }

  function drag(event: PointerEvent) {
    const box = root.current?.getBoundingClientRect()
    if (!dragging || !box) return
    const rtl = across && getComputedStyle(event.currentTarget).direction === 'rtl'
    const share = across ? (event.clientX - box.left) / box.width : (event.clientY - box.top) / box.height
    change((rtl ? 1 - share : share) * 100)
  }

  function press(event: KeyboardEvent) {
    const step = event.shiftKey ? 10 : 2
    const rtl = across && getComputedStyle(event.currentTarget).direction === 'rtl'
    const less = across ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
    const more = across ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
    if (event.key === less) change(size - step <= min && size > min ? min : size - step)
    else if (event.key === more) change(size === 0 ? min : size + step)
    else if (event.key === 'Home') change(min)
    else if (event.key === 'End') change(max)
    else if (event.key === 'Enter' && collapsible) change(size === 0 ? open.current : 0)
    else return
    event.preventDefault()
  }

  return (
    <div
      ref={root}
      data-slot="resizable-panels"
      data-orientation={orientation}
      data-dragging={dragging || undefined}
      className={cn(
        'flex size-full min-h-0 min-w-0',
        !across && 'flex-col',
        dragging && 'select-none **:[iframe]:pointer-events-none',
        className,
      )}
      {...props}
    >
      <div
        id={id}
        data-slot="resizable-panels-first"
        // A folded panel must not be reachable with Tab.
        inert={size === 0}
        className="min-h-0 min-w-0 shrink-0 overflow-hidden"
        style={{ flexBasis: `${size}%` }}
      >
        {first}
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: an hr cannot be focused and moved */}
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-controls={id}
        aria-orientation={across ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(size)}
        aria-valuemin={collapsible ? 0 : min}
        aria-valuemax={max}
        aria-valuetext={size === 0 ? 'Folded away' : `${Math.round(size)} percent`}
        className={cn(
          'group relative z-10 shrink-0 touch-none bg-border outline-none transition-colors duration-quick',
          'hover:bg-border-strong focus-visible:bg-ring data-dragging:bg-active',
          across ? 'w-px cursor-col-resize' : 'h-px cursor-row-resize',
          // The line is thin, the place to grab it is not.
          'after:absolute after:content-[""]',
          across
            ? 'after:-inset-x-1.5 pointer-coarse:after:-inset-x-5 after:inset-y-0'
            : 'after:-inset-y-1.5 pointer-coarse:after:-inset-y-5 after:inset-x-0',
        )}
        data-dragging={dragging || undefined}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          setDragging(true)
        }}
        onPointerMove={drag}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onDoubleClick={() => change(collapsible && size > 0 ? 0 : open.current || defaultSize)}
        onKeyDown={press}
      >
        <span
          aria-hidden
          className={cn(
            '-translate-1/2 absolute top-1/2 left-1/2 rounded-full bg-border-strong transition-colors duration-quick group-focus-visible:bg-ring group-data-dragging:bg-active',
            across ? 'h-8 w-1' : 'h-1 w-8',
          )}
        />
      </div>
      <div data-slot="resizable-panels-second" className="min-h-0 min-w-0 flex-1 overflow-hidden">
        {second}
      </div>
    </div>
  )
}
