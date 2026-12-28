'use client'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import type { VariantProps } from 'class-variance-authority'
import { Spinner } from '@/components/ui/spinner'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'

export interface ButtonProps
  extends Omit<ButtonPrimitive.Props, 'className'>,
    VariantProps<typeof buttonVariants> {
  className?: string
  /** Shows a spinner over the label. The width stays the same and clicks are ignored. */
  loading?: boolean
}

export function Button({ className, variant, size, loading, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      className={cn(
        buttonVariants({ variant, size }),
        loading && 'opacity-100 data-disabled:opacity-100',
        className,
      )}
      {...props}
    >
      {loading ? (
        <>
          {/* Hidden by colour: `invisible` would take the name away from screen readers. */}
          <span className="contents text-transparent [&>*]:opacity-0">{children}</span>
          <span className="absolute inset-0 grid place-items-center">
            <Spinner />
          </span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { buttonVariants }
