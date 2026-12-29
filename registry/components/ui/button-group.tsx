import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export interface ButtonGroupProps extends ComponentProps<'div'> {
  /** What the buttons do together, such as "Move between issues". */
  label: string
  orientation?: 'horizontal' | 'vertical'
}

/**
 * Buttons that belong together, joined into one shape: a main action with a menu beside it, or
 * back and forward. To choose one of several use Toggle group.
 */
export function ButtonGroup({ label, orientation = 'horizontal', className, ...props }: ButtonGroupProps) {
  const row = orientation === 'horizontal'
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields
    <div
      role="group"
      aria-label={label}
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        'inline-flex w-fit [&>*]:relative [&>*]:focus-visible:z-10 [&>*]:active:scale-100!',
        row
          ? '[&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none'
          : 'flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none',
        className,
      )}
      {...props}
    />
  )
}

/** The line between two filled buttons, which have no border of their own. */
export function ButtonGroupLine({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      data-slot="button-group-line"
      className={cn('z-10 w-px shrink-0 self-stretch bg-background/30', className)}
      {...props}
    />
  )
}
