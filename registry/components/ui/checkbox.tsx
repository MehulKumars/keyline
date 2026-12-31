'use client'

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { cn } from '@/lib/cn'

/**
 * A yes or no that is saved with the form. Use `indeterminate` for "some of them".
 * It fades only while someone is on it, so "Select all" changes a thousand rows at once and quickly.
 */
export function Checkbox({
  className,
  ...props
}: Omit<CheckboxPrimitive.Root.Props, 'className' | 'children' | 'render'> & { className?: string }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'fade-in-use hit-area-small inline-grid size-4.5 shrink-0 place-items-center rounded-xs border border-input bg-background',
        'transition-[background-color,border-color,scale] duration-quick hover:border-muted-foreground active:scale-95',
        'data-checked:border-active data-indeterminate:border-active data-checked:bg-active data-indeterminate:bg-active',
        'data-invalid:border-destructive aria-invalid:border-destructive',
        'data-disabled:opacity-45',
        className,
      )}
      render={(box, state) => (
        <span {...box}>
          {(state.checked || state.indeterminate) && (
            <svg
              data-slot="checkbox-indicator"
              aria-hidden="true"
              viewBox="0 0 256 256"
              fill="currentColor"
              className="size-3.5 text-active-foreground transition-[opacity,scale] duration-quick ease-out starting:scale-50 starting:opacity-0"
            >
              <path
                d={
                  state.indeterminate
                    ? 'M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z'
                    : 'M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z'
                }
              />
            </svg>
          )}
        </span>
      )}
      {...props}
    />
  )
}
