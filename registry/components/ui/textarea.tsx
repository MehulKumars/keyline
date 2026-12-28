'use client'

import { Field as FieldPrimitive } from '@base-ui/react/field'
import type { ComponentProps } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/**
 * Several lines of text. Grows with what is typed up to a maximum height, then scrolls.
 * Change the limit with a `max-h-*` class.
 */
export function Textarea({ className, rows = 3, ...props }: ComponentProps<'textarea'>) {
  return (
    <FieldPrimitive.Control
      render={<textarea rows={rows} {...props} />}
      data-slot="textarea"
      disabled={props.disabled}
      className={cn(
        controlClass,
        'field-sizing-content max-h-60 min-h-20 w-full min-w-0 resize-none px-3 py-2',
        className,
      )}
    />
  )
}
