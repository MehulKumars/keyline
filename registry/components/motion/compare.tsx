'use client'

import { type ComponentProps, type CSSProperties, type ReactNode, useState } from 'react'
import { cn } from '@/lib/cn'

export interface CompareProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> {
  /** Shown on the left. Both sides must line up. The taller one sets the height. */
  before: ReactNode
  /** Shown on the right. */
  after: ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Where the line starts, 0 to 100. Put it where the difference is easiest to see. */
  defaultValue?: number
}

export function Compare({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  defaultValue = 50,
  className,
  style,
  ...props
}: CompareProps) {
  const [at, setAt] = useState(defaultValue)
  const [held, setHeld] = useState(false)

  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setAt(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100)))
  }

  return (
    <div
      data-slot="compare"
      data-held={held || undefined}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        setHeld(true)
        follow(e)
      }}
      onPointerMove={(e) => held && follow(e)}
      onPointerUp={() => setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      className={cn(
        'group/compare relative isolate grid cursor-ew-resize touch-pan-y select-none overflow-clip rounded-xl',
        className,
      )}
      style={{ '--at': `${at}%`, ...style } as CSSProperties}
      {...props}
    >
      {/* Each label lies on its own side, so the line uncovers and covers it like the picture. */}
      <div className="relative min-w-0 [grid-area:1/1] [&_img]:pointer-events-none">
        {before}
        <Label className="left-3">{beforeLabel}</Label>
      </div>
      <div className="relative min-w-0 [clip-path:inset(0_0_0_var(--at))] [grid-area:1/1] [&_img]:pointer-events-none">
        {after}
        <Label className="right-3">{afterLabel}</Label>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-(--at) z-10 w-px -translate-x-1/2 bg-foreground outline-[1.5px] outline-background">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(at)}
          onChange={(e) => setAt(Number(e.target.value))}
          aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
          aria-valuetext={`${Math.round(at)}% ${beforeLabel}`}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 left-1/2 flex h-10 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-[3px]',
            'rounded-md bg-foreground outline-[1.5px] outline-background transition-[scale] duration-press ease-out',
            'peer-focus-visible:ring-4 peer-focus-visible:ring-ring',
            'group-data-held/compare:scale-95 motion-reduce:scale-100!',
          )}
        >
          <i className="h-4 w-px bg-background" />
          <i className="h-4 w-px bg-background" />
        </span>
      </div>
    </div>
  )
}

function Label({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute bottom-3 rounded-sm bg-popover px-2 py-0.5 font-medium text-popover-foreground text-xs shadow-sm',
        className,
      )}
    >
      {children}
    </span>
  )
}
