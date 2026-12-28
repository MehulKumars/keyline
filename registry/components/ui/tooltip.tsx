'use client'

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Wrap the app once. The first tooltip waits, its neighbours then appear at once. */
export function TooltipProvider({ delay = 500, timeout = 400, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} timeout={timeout} {...props} />
}

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export function TooltipContent({
  className,
  children,
  shortcut,
  side = 'top',
  align = 'center',
  sideOffset = 6,
  ...props
}: Omit<TooltipPrimitive.Popup.Props, 'className'> &
  Pick<TooltipPrimitive.Positioner.Props, 'side' | 'align' | 'sideOffset'> & {
    className?: string
    /** Keys that do the same as the control, for example "Ctrl B". */
    shortcut?: ReactNode
  }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner className="z-50" side={side} align={align} sideOffset={sideOffset}>
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            'flex max-w-64 items-center gap-2 rounded-sm bg-foreground px-2 py-1 font-medium text-background text-xs shadow-md',
            'origin-(--transform-origin) transition-[opacity,scale] duration-press ease-out',
            'data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-instant:transition-none',
            className,
          )}
          {...props}
        >
          {children}
          {shortcut && <kbd className="font-sans opacity-70">{shortcut}</kbd>}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
