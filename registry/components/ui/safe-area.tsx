'use client'

import { type ComponentProps, type CSSProperties, type ReactNode, type RefObject, useRef } from 'react'
import { cn } from '@/lib/cn'

/**
 * How far the notch, the rounded corners and the home bar reach into the page. The custom property
 * wins, so a preview on a desk can pretend to be a phone. The page needs `viewport-fit=cover`.
 */
const edges = {
  top: 'pt-[max(var(--safe-min,0px),var(--safe-top,env(safe-area-inset-top,0px)))]',
  bottom: 'pb-[max(var(--safe-min,0px),var(--safe-bottom,env(safe-area-inset-bottom,0px)))]',
  left: 'pl-[max(var(--safe-min,0px),var(--safe-left,env(safe-area-inset-left,0px)))]',
  right: 'pr-[max(var(--safe-min,0px),var(--safe-right,env(safe-area-inset-right,0px)))]',
}

/** Padding that keeps content clear of the notch and the home bar, and is never less than `min`. */
export function SafeArea({
  className,
  edge = ['top', 'bottom', 'left', 'right'],
  min = '0px',
  style,
  ...props
}: ComponentProps<'div'> & {
  edge?: (keyof typeof edges)[]
  /** The padding on a screen without a notch, for example `1rem`. */
  min?: string
}) {
  return (
    <div
      data-slot="safe-area"
      style={{ '--safe-min': min, ...style } as CSSProperties}
      className={cn(
        edge.map((e) => edges[e]),
        className,
      )}
      {...props}
    />
  )
}

/**
 * One phone screen on a desk, with a status bar and a home bar that take up room. Anything `fixed`
 * stays inside it. For previews and documentation, not for the app itself.
 */
export function PhoneFrame({
  className,
  children,
  time = '9:41',
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** Takes the frame as a ref, for overlays that must open inside it. */
  children: ReactNode | ((frame: RefObject<HTMLDivElement | null>) => ReactNode)
  time?: string
}) {
  const frame = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={frame}
      data-slot="phone-frame"
      style={{ '--safe-top': '2.75rem', '--safe-bottom': '1.5rem' } as CSSProperties}
      className={cn(
        'relative isolate mx-auto flex h-[42rem] w-full max-w-[24.375rem] translate-z-0 flex-col overflow-hidden rounded-2xl border border-border-strong bg-background text-left text-foreground',
        className,
      )}
      {...props}
    >
      {/* Its own layer, so that a sheet opened in the frame covers a header that sticks. */}
      <div className="isolate flex min-h-0 flex-1 flex-col">
        {typeof children === 'function' ? children(frame) : children}
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute top-3 left-6 z-30 font-semibold text-sm tabular-nums"
      >
        {time}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2 left-1/2 z-30 h-1 w-32 -translate-x-1/2 rounded-full bg-foreground"
      />
    </div>
  )
}
