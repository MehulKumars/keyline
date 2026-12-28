'use client'

import { Field as FieldPrimitive } from '@base-ui/react/field'
import { Fieldset as FieldsetPrimitive } from '@base-ui/react/fieldset'
import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * One control with its label, help and error. When an error shows it takes the
 * description's place, so the form below does not jump.
 */
export function Field({
  className,
  ...props
}: Omit<FieldPrimitive.Root.Props, 'className'> & { className?: string }) {
  return (
    <FieldPrimitive.Root
      data-slot="field"
      className={cn(
        'flex min-w-0 flex-col items-stretch gap-1.5',
        '[&:has(>[data-slot=field-error])>[data-slot=field-description]]:hidden',
        className,
      )}
      {...props}
    />
  )
}

export function FieldLabel({
  className,
  children,
  hint,
  ...props
}: Omit<FieldPrimitive.Label.Props, 'className'> & {
  className?: string
  /** A quiet word after the label, such as "optional" or "required". */
  hint?: ReactNode
}) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(
        'flex w-full items-baseline justify-between gap-3 font-medium text-foreground text-sm data-disabled:opacity-55',
        className,
      )}
      {...props}
    >
      {children}
      {hint && <span className="font-normal text-muted-foreground text-xs">{hint}</span>}
    </FieldPrimitive.Label>
  )
}

export function FieldDescription({
  className,
  ...props
}: Omit<FieldPrimitive.Description.Props, 'className'> & { className?: string }) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn('text-muted-foreground text-xs', className)}
      {...props}
    />
  )
}

/**
 * Shows only when the field is invalid. With no children it shows the browser's or
 * the server's message; use `match="valueMissing"` and friends to word your own.
 */
export function FieldError({
  className,
  children,
  ...props
}: Omit<FieldPrimitive.Error.Props, 'className'> & { className?: string }) {
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      className={cn('flex items-start gap-1.5 text-destructive-text text-xs', className)}
      {...props}
      render={({ children: message, ...rest }) => (
        <div {...rest}>
          <WarningCircleIcon weight="bold" className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{children ?? message}</span>
        </div>
      )}
    />
  )
}

/** Stacks fields with even space between them. */
export function FieldGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-group" className={cn('flex flex-col gap-4', className)} {...props} />
}

/** Fields that answer one question, such as an address or a set of checkboxes. */
export function FieldSet({
  className,
  ...props
}: Omit<FieldsetPrimitive.Root.Props, 'className'> & { className?: string }) {
  return (
    <FieldsetPrimitive.Root
      data-slot="field-set"
      className={cn('flex min-w-0 flex-col gap-3 border-0 p-0', className)}
      {...props}
    />
  )
}

export function FieldLegend({
  className,
  ...props
}: Omit<FieldsetPrimitive.Legend.Props, 'className'> & { className?: string }) {
  return (
    <FieldsetPrimitive.Legend
      data-slot="field-legend"
      className={cn('font-semibold text-base text-foreground', className)}
      {...props}
    />
  )
}
