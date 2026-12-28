import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** One key. Write the name the person sees on their keyboard. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex h-5 min-w-5 select-none items-center justify-center rounded-xs border border-b-2 bg-muted px-1.5 font-mono text-muted-foreground text-xs',
        className,
      )}
      {...props}
    />
  )
}

/** Keys pressed together. */
export function KbdGroup({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="kbd-group" className={cn('inline-flex items-center gap-1', className)} {...props} />
}
