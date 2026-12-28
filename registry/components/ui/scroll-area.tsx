'use client'

import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import { cn } from '@/lib/cn'

const bar =
  'pointer-events-none flex touch-none select-none p-0.5 opacity-0 transition-opacity duration-panel data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0'

/** Give the root a height (or max height) through `className`. */
export function ScrollArea({
  className,
  viewportClassName,
  children,
  orientation = 'vertical',
  fade = false,
  label,
  ...props
}: Omit<ScrollAreaPrimitive.Root.Props, 'className'> & {
  className?: string
  viewportClassName?: string
  orientation?: 'vertical' | 'horizontal' | 'both'
  /** Fades the edge where there is more to see. */
  fade?: boolean
  /** Names the region for screen readers, since it can be focused and scrolled with the keyboard. */
  label?: string
}) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn('relative flex min-h-0 flex-col overflow-hidden', className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        aria-label={label}
        role={label ? 'region' : undefined}
        className={cn(
          'min-h-0 flex-1 overscroll-contain -outline-offset-2',
          fade &&
            orientation === 'vertical' &&
            '[mask-image:linear-gradient(to_bottom,transparent,#000_min(2rem,var(--scroll-area-overflow-y-start,0px)),#000_calc(100%-min(2rem,var(--scroll-area-overflow-y-end,2rem))),transparent)]',
          fade &&
            orientation === 'horizontal' &&
            '[mask-image:linear-gradient(to_right,transparent,#000_min(2rem,var(--scroll-area-overflow-x-start,0px)),#000_calc(100%-min(2rem,var(--scroll-area-overflow-x-end,2rem))),transparent)]',
          viewportClassName,
        )}
      >
        <ScrollAreaPrimitive.Content>{children}</ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {orientation !== 'horizontal' && (
        <ScrollAreaPrimitive.Scrollbar className={cn(bar, 'w-2.5 justify-center')}>
          <ScrollAreaPrimitive.Thumb className="w-full rounded-full bg-border-strong" />
        </ScrollAreaPrimitive.Scrollbar>
      )}
      {orientation !== 'vertical' && (
        <ScrollAreaPrimitive.Scrollbar
          orientation="horizontal"
          className={cn(bar, 'h-2.5 flex-col justify-center')}
        >
          <ScrollAreaPrimitive.Thumb className="h-full rounded-full bg-border-strong" />
        </ScrollAreaPrimitive.Scrollbar>
      )}
    </ScrollAreaPrimitive.Root>
  )
}
