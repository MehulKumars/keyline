import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Picks one of a few views. Always has a value. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  /** Value, label, and a class for the odd one out. */
  options: readonly (readonly [T, ReactNode, string?])[]
  label: string
  className?: string
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => next && onChange(next as T)}
      className={cn('inline-flex rounded-md bg-muted p-0.5', className)}
    >
      {options.map(([id, name, extra]) => (
        <Toggle
          key={id}
          value={id}
          className={cn(
            'hit-area flex h-[calc(var(--control-md)-var(--spacing))] flex-1 items-center justify-center whitespace-nowrap rounded-inner-0.5 px-3 text-muted-foreground text-sm transition-colors duration-quick [--outer-radius:var(--radius-md)] hover:text-foreground data-pressed:bg-background data-pressed:font-medium data-pressed:text-foreground data-pressed:shadow-xs dark:data-pressed:bg-accent',
            extra,
          )}
        >
          {name}
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
