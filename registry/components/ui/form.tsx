'use client'

import { Form as FormPrimitive } from '@base-ui/react/form'
import { CheckCircleIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * A form that shows each Field's error after the first try to send it and moves
 * focus to the first one. Pass server errors in `errors`, keyed by field name.
 */
export function Form({
  className,
  ...props
}: Omit<FormPrimitive.Props, 'className'> & { className?: string }) {
  return <FormPrimitive data-slot="form" className={cn('flex w-full flex-col gap-4', className)} {...props} />
}

/** A short note that the form was saved. Keep it mounted and pass the words when there is news. */
export function FormStatus({ className, children, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="form-status"
      role="status"
      className={cn('flex min-h-5 items-center gap-1.5 text-sm text-success-text', className)}
      {...props}
    >
      {children && <CheckCircleIcon weight="fill" aria-hidden="true" className="size-4 shrink-0" />}
      {children}
    </p>
  )
}
