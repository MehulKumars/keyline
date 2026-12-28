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
  ...props
}: Omit<TogglePrimitive.Props, 'className'> & { className?: string }) {
  return <TogglePrimitive data-slot="toggle" className={cn(toggleClass, className)} {...props} />
}
