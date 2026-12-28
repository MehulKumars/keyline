'use client'

import { Toolbar as ToolbarPrimitive } from '@base-ui/react/toolbar'
import { cn } from '@/lib/cn'

type Styled<T> = Omit<T, 'className'> & { className?: string }

/** A row of controls that is one stop for Tab. Arrow keys move inside it. */
export function Toolbar({ className, ...props }: Styled<ToolbarPrimitive.Root.Props>) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      className={cn(
        'panel no-scrollbar flex w-fit max-w-full items-center gap-1 overflow-x-auto p-1 [--outer-radius:var(--radius-xl)]',
        className,
      )}
      {...props}
    />
  )
}

export function ToolbarButton({ className, ...props }: Styled<ToolbarPrimitive.Button.Props>) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      className={cn(
        'pressable inline-flex h-control-sm pointer-coarse:h-11 min-w-control-sm shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-inner-1 px-2 font-medium text-sm -outline-offset-2',
        'hover:bg-accent data-popup-open:bg-accent data-pressed:bg-brand-soft data-pressed:text-brand-text data-disabled:opacity-45 [&_svg]:size-4',
        className,
      )}
      {...props}
    />
  )
}

export function ToolbarGroup({ className, ...props }: Styled<ToolbarPrimitive.Group.Props>) {
  return <ToolbarPrimitive.Group className={cn('flex items-center gap-0.5', className)} {...props} />
}

export function ToolbarSeparator({ className, ...props }: Styled<ToolbarPrimitive.Separator.Props>) {
  return (
    <ToolbarPrimitive.Separator className={cn('mx-1 h-5 w-px shrink-0 bg-border', className)} {...props} />
  )
}
