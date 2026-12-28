'use client'

import { type ComponentProps, type ReactNode, useRef } from 'react'
import { useBox } from '@/hooks/use-box'
import { cn } from '@/lib/cn'

export interface DimensionsProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The thing to measure. It takes the room that is left and is measured again whenever it changes. */
  children: ReactNode
  /** Turns pixels into what the reader cares about. */
  format?: (pixels: number, side: 'width' | 'height') => string
  /** Which sides get a line. */
  sides?: 'both' | 'width' | 'height'
  tone?: 'quiet' | 'brand'
}

/** Dimension lines as on a working drawing. The numbers are the real size of what is inside. */
export function Dimensions({
  children,
  format = (px) => `${Math.round(px)} px`,
  sides = 'both',
  tone = 'quiet',
  className,
  ...props
}: DimensionsProps) {
  const inner = useRef<HTMLDivElement>(null)
  const box = useBox(inner)
  return (
    <div
      data-slot="dimensions"
      className={cn(
        'grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)]',
        tone === 'brand' ? 'text-brand-text' : 'text-muted-foreground',
        className,
      )}
      {...props}
    >
      {sides !== 'height' && <Line className="col-start-2 mb-2">{box && format(box.width, 'width')}</Line>}
      {sides !== 'width' && (
        <Line upright className="row-start-2 mr-2">
          {box && format(box.height, 'height')}
        </Line>
      )}
      <div ref={inner} className="col-start-2 row-start-2 min-w-0 text-foreground">
        {children}
      </div>
    </div>
  )
}

/** Line, slanted tick at both ends, number in the gap. Upright ones are read from the right, as on paper. */
function Line({
  upright,
  className,
  children,
}: {
  upright?: boolean
  className?: string
  children: ReactNode
}) {
  const tick = 'absolute size-2.5 -translate-1/2 border-current'
  const slash = 'absolute top-1/2 left-1/2 h-3 w-px -translate-1/2 rotate-45 bg-current'
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex min-h-4 min-w-4 items-center text-xs leading-none',
        upright && 'flex-col',
        className,
      )}
    >
      {/* The short lines that carry the edge of the object up to the dimension line. */}
      <i
        className={cn(
          'absolute opacity-40',
          upright
            ? 'inset-y-0 -right-1 left-0 border-current border-y'
            : 'inset-x-0 top-0 -bottom-1 border-current border-x',
        )}
      />
      <i className={cn('relative flex-1 bg-current opacity-70', upright ? 'w-px' : 'h-px')} />
      <span className={cn('whitespace-nowrap', 'px-2', upright && 'rotate-180 [writing-mode:vertical-rl]')}>
        {children}
      </span>
      <i className={cn('relative flex-1 bg-current opacity-70', upright ? 'w-px' : 'h-px')} />
      <i className={cn(tick, upright ? 'top-0 left-1/2' : 'top-1/2 left-0')}>
        <i className={slash} />
      </i>
      <i className={cn(tick, upright ? 'top-full left-1/2' : 'top-1/2 left-full')}>
        <i className={slash} />
      </i>
    </div>
  )
}
