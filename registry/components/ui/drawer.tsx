'use client'

import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * A sheet from the bottom that can be dragged away. Pass `snapPoints` (for example `[0.45, 1]`)
 * to let it rest part way.
 */
export function Drawer<Payload>(props: DrawerPrimitive.Root.Props<Payload>) {
  return <DrawerPrimitive.Root {...props} />
}

export function DrawerTrigger<Payload>(props: DrawerPrimitive.Trigger.Props<Payload>) {
  return <DrawerPrimitive.Trigger {...props} />
}

export function DrawerClose(props: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close {...props} />
}

type Styled<T> = Omit<T, 'className'> & { className?: string }

export function DrawerContent({
  className,
  children,
  full = false,
  container,
  ...props
}: Styled<DrawerPrimitive.Popup.Props> & {
  /** Opens inside this element instead of the window. It needs a transform, so that `fixed` stays in it. */
  container?: DrawerPrimitive.Portal.Props['container']
  /** Takes the full height. Use it together with `snapPoints`. */
  full?: boolean
}) {
  return (
    <DrawerPrimitive.Portal container={container}>
      <DrawerPrimitive.Backdrop
        className={cn(
          'fixed inset-0 bg-overlay transition-opacity duration-drawer ease-drawer data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0',
          // With snap points the progress is already 1 at the lowest one, which would hide the dimming.
          !full && 'opacity-[calc(1-var(--drawer-swipe-progress,0))]',
        )}
      />
      <DrawerPrimitive.Viewport className="fixed inset-0 flex items-end justify-center">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            'flex max-h-[calc(100dvh-2rem)] w-full max-w-lg touch-none flex-col rounded-t-2xl bg-popover text-popover-foreground shadow-lg outline-none',
            '[transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))]',
            'transition-transform duration-drawer ease-drawer data-swiping:select-none data-swiping:duration-0',
            'data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)]',
            'motion-reduce:duration-0',
            full && 'h-[calc(100dvh-2rem)]',
            className,
          )}
          {...props}
        >
          <div aria-hidden className="flex shrink-0 justify-center pt-3 pb-1">
            <span className="h-1.5 w-10 rounded-full bg-border-strong" />
          </div>
          {children}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

export function DrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="drawer-header" className={cn('grid gap-1 px-5 pt-2 pb-3', className)} {...props} />
}

/** The part that scrolls. Dragging here scrolls first, then moves the drawer. */
export function DrawerBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <DrawerPrimitive.Content
      data-slot="drawer-body"
      // Without a stop here, someone on a keyboard could not scroll a drawer that has only text.
      tabIndex={0}
      className={cn(
        'min-h-0 flex-1 touch-auto overflow-y-auto overscroll-contain px-5 pb-[calc(var(--drawer-snap-point-offset,0px)+max(1.25rem,env(safe-area-inset-bottom)))]',
        'focus-visible:outline-offset-[-2px]',
        className,
      )}
      {...props}
    />
  )
}

export function DrawerFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn('grid gap-2 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]', className)}
      {...props}
    />
  )
}

export function DrawerTitle({ className, ...props }: Styled<DrawerPrimitive.Title.Props>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn('font-semibold text-lg', className)}
      {...props}
    />
  )
}

export function DrawerDescription({ className, ...props }: Styled<DrawerPrimitive.Description.Props>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}
