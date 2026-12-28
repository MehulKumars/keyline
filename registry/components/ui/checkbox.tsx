'use client'

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { CheckIcon, MinusIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

/** A yes or no that is saved with the form. Use `indeterminate` for "some of them". */
export function Checkbox({
  className,
  ...props
}: Omit<CheckboxPrimitive.Root.Props, 'className'> & { className?: string }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'hit-area inline-grid size-4.5 shrink-0 place-items-center rounded-xs border border-input bg-background',
        'transition-[background-color,border-color,scale] duration-quick hover:border-muted-foreground active:scale-95',
        'data-checked:border-active data-indeterminate:border-active data-checked:bg-active data-indeterminate:bg-active',
        'data-invalid:border-destructive aria-invalid:border-destructive',
        'data-disabled:opacity-45',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-items-center text-active-foreground transition-[opacity,scale] duration-quick ease-out data-ending-style:scale-50 data-starting-style:scale-50 data-ending-style:opacity-0 data-starting-style:opacity-0"
        render={(indicator, state) => (
          <span {...indicator}>
            {state.indeterminate ? (
              <MinusIcon weight="bold" className="size-3.5" />
            ) : (
              <CheckIcon weight="bold" className="size-3.5" />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}
