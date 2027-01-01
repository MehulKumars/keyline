'use client'

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function AlertDialog<Payload>(props: AlertDialogPrimitive.Root.Props<Payload>) {
  return <AlertDialogPrimitive.Root {...props} />
}

export function AlertDialogTrigger<Payload>(props: AlertDialogPrimitive.Trigger.Props<Payload>) {
  return <AlertDialogPrimitive.Trigger {...props} />
}

export function AlertDialogClose(props: AlertDialogPrimitive.Close.Props) {
  return <AlertDialogPrimitive.Close {...props} />
}

type Styled<T> = Omit<T, 'className'> & { className?: string }

/** A click outside does nothing: the person has to pick an answer. Put the safe button first. */
export function AlertDialogContent({ className, ...props }: Styled<AlertDialogPrimitive.Popup.Props>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop className="fixed inset-0 bg-overlay transition-opacity duration-panel ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-quick" />
      <AlertDialogPrimitive.Viewport className="fixed inset-0 grid place-items-center overflow-y-auto overscroll-contain p-4">
        <AlertDialogPrimitive.Popup
          data-slot="alert-dialog-content"
          className={cn(
            'relative grid w-full max-w-md gap-5 rounded-2xl bg-popover p-6 text-popover-foreground shadow-lg outline-none',
            'transition-[opacity,scale] duration-panel ease-out data-ending-style:duration-quick',
            'data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.96] data-starting-style:opacity-0',
            'motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100',
            className,
          )}
          {...props}
        />
      </AlertDialogPrimitive.Viewport>
    </AlertDialogPrimitive.Portal>
  )
}

export function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-header" className={cn('grid gap-1.5', className)} {...props} />
}

export function AlertDialogTitle({ className, ...props }: Styled<AlertDialogPrimitive.Title.Props>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn('wrap-anywhere font-semibold text-lg', className)}
      {...props}
    />
  )
}

export function AlertDialogDescription({
  className,
  ...props
}: Styled<AlertDialogPrimitive.Description.Props>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  )
}
