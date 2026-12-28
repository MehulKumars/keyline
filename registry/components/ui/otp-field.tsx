'use client'

import { OTPField as OTPFieldPrimitive } from '@base-ui/react/otp-field'
import { Fragment } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export type OTPFieldProps = Omit<OTPFieldPrimitive.Root.Props, 'className' | 'children' | 'length'> & {
  className?: string
  length?: number
  /** Splits the boxes into groups of this size, such as 3 for a six digit code. */
  groupSize?: number
}

/**
 * Boxes for a one-time code. Pasting the whole code fills them all.
 * Name it with a FieldLabel, or a label whose htmlFor is this part's `id`.
 */
export function OTPField({ className, length = 6, groupSize, ...props }: OTPFieldProps) {
  return (
    <OTPFieldPrimitive.Root
      data-slot="otp-field"
      length={length}
      className={cn('flex w-full items-center gap-1.5', className)}
      {...props}
    >
      {Array.from({ length }, (_, i) => (
        <Fragment key={i}>
          {groupSize && i > 0 && i % groupSize === 0 && (
            <OTPFieldPrimitive.Separator className="h-px w-2 shrink-0 bg-input" />
          )}
          <OTPFieldPrimitive.Input
            // The first box takes the name of the field's label.
            aria-label={i === 0 ? undefined : `Character ${i + 1} of ${length}`}
            className={cn(
              controlClass,
              'h-control-lg w-10 min-w-0 shrink text-center font-medium text-lg tabular-nums',
            )}
          />
        </Fragment>
      ))}
    </OTPFieldPrimitive.Root>
  )
}
