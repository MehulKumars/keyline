'use client'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export function Sheet<Payload>(props: DialogPrimitive.Root.Props<Payload>) {
  return <DialogPrimitive.Root {...props} />
}

export function SheetTrigger<Payload>(props: DialogPrimitive.Trigger.Props<Payload>) {
  return <DialogPrimitive.Trigger {...props} />
}

export function SheetClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close {...props} />
}

type Styled<T> = Omit<T, 'className'> & { className?: string }

const SIDES = {
  right:
    'inset-y-0 right-0 h-full w-[min(26rem,calc(100%-3rem))] rounded-l-2xl data-ending-style:translate-x-full data-starting-style:translate-x-full',
  left: 'inset-y-0 left-0 h-full w-[min(20rem,calc(100%-3rem))] rounded-r-2xl data-ending-style:-translate-x-full data-starting-style:-translate-x-full',
  top: 'inset-x-0 top-0 max-h-[85dvh] rounded-b-2xl data-ending-style:-translate-y-full data-starting-style:-translate-y-full',
  bottom:
    'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl data-ending-style:translate-y-full data-starting-style:translate-y-full',
}

/**
 * Put SheetHeader, SheetBody and SheetFooter inside. Only the body scrolls,
 * so the title and the buttons stay in reach.
 */
export function SheetContent({
  className,
  children,
  side = 'right',
  showClose = true,
  ...props
}: Styled<DialogPrimitive.Popup.Props> & { side?: keyof typeof SIDES; showClose?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 bg-overlay transition-opacity duration-drawer ease-drawer data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-panel" />
      <DialogPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          'fixed flex flex-col bg-popover text-popover-foreground shadow-lg outline-none',
          'transition-[translate,opacity] duration-drawer ease-drawer data-ending-style:duration-panel',
          'motion-reduce:data-ending-style:translate-none motion-reduce:data-starting-style:translate-none motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0',
          SIDES[side],
          className,
        )}
        {...props}
      >
        {children}
        {showClose && (
          <DialogPrimitive.Close
            render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}
            className="absolute top-[calc(--spacing(5)+(var(--text-lg)*var(--text-lg--line-height)-var(--control-sm))/2)] right-[calc(--spacing(5)-(var(--control-sm)-1rem)/2)] text-muted-foreground hover:text-foreground"
          >
            <XIcon />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-header" className={cn('grid gap-1.5 p-5 pr-14', className)} {...props} />
}

export function SheetBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-body"
      className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-1 last:pb-5', className)}
      {...props}
    />
  )
}

export function SheetFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        'flex justify-end gap-2 border-t px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]',
        className,
      )}
      {...props}
    />
  )
}

export function SheetTitle({ className, ...props }: Styled<DialogPrimitive.Title.Props>) {
  return (
    <DialogPrimitive.Title
      data-slot="sheet-title"
      className={cn('font-semibold text-lg', className)}
      {...props}
    />
  )
}

export function SheetDescription({ className, ...props }: Styled<DialogPrimitive.Description.Props>) {
  return (
    <DialogPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}
