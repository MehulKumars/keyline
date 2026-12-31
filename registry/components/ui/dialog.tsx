'use client'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export function Dialog<Payload>(props: DialogPrimitive.Root.Props<Payload>) {
  return <DialogPrimitive.Root {...props} />
}

export function DialogTrigger<Payload>(props: DialogPrimitive.Trigger.Props<Payload>) {
  return <DialogPrimitive.Trigger {...props} />
}

export function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close {...props} />
}

/** Opens one dialog from many places, even outside its tree. */
export function createDialogHandle<Payload>() {
  return DialogPrimitive.createHandle<Payload>()
}

export function DialogContent({
  className,
  children,
  showClose = true,
  ...props
}: Omit<DialogPrimitive.Popup.Props, 'className'> & { className?: string; showClose?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        className="fixed inset-0 bg-overlay transition-opacity duration-panel ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-quick"
      />
      <DialogPrimitive.Viewport className="fixed inset-0 grid place-items-center overflow-y-auto overscroll-contain p-4">
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          className={cn(
            'relative grid w-full max-w-md gap-5 rounded-2xl bg-popover p-6 text-popover-foreground shadow-lg outline-none',
            'transition-[opacity,scale] duration-panel ease-out data-ending-style:duration-quick',
            'data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.96] data-starting-style:opacity-0',
            'motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100',
            className,
          )}
          {...props}
        >
          {children}
          {showClose && (
            <DialogPrimitive.Close
              data-slot="dialog-close"
              render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}
              className="absolute top-[calc(--spacing(6)+(var(--text-lg)*var(--text-lg--line-height)-var(--control-sm))/2)] right-[calc(--spacing(6)-(var(--control-sm)-1rem)/2)] text-muted-foreground hover:text-foreground"
            >
              <XIcon />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" className={cn('grid gap-1.5 pr-8', className)} {...props} />
}

export function DialogTitle({
  className,
  ...props
}: Omit<DialogPrimitive.Title.Props, 'className'> & { className?: string }) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('font-semibold text-lg', className)}
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: Omit<DialogPrimitive.Description.Props, 'className'> & { className?: string }) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

/** Buttons sit on the right with the main action last. On a phone they stack, main action on top. */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  )
}
