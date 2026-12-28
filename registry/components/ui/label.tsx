import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** A label for a control outside a Field. Inside a Field use FieldLabel. */
export function Label({ className, ...props }: ComponentProps<'label'>) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the caller passes htmlFor or wraps the control
    <label
      data-slot="label"
      className={cn('inline-flex items-center gap-2 font-medium text-foreground text-sm', className)}
      {...props}
    />
  )
}
