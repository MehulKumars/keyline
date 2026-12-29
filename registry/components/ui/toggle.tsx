'use client'

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { cn } from '@/lib/cn'

export const toggleClass = [
  'pressable hit-area inline-flex h-control-md min-w-control-md shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 font-medium text-muted-foreground text-sm',
  'hover:bg-accent hover:text-foreground data-pressed:bg-brand-soft data-pressed:text-brand-text',
  'data-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
].join(' ')

/** A button that stays pressed: bold, pin, mute. Icon-only ones need an `aria-label`. */
export function Toggle({
  className,
  size = 'md',
  ...props
}: Omit<TogglePrimitive.Props, 'className'> & {
  className?: string
  /** `sm` for many of them close together, such as columns to show. */
  size?: 'sm' | 'md'
}) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(
        toggleClass,
        size === 'sm' && 'h-control-sm min-w-control-sm gap-1.5 rounded-sm px-2 text-xs [&_svg]:size-3.5',
        className,
      )}
      {...props}
    />
  )
}
