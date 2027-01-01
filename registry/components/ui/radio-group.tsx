'use client'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** One choice out of a few, all visible at once. */
export function RadioGroup<Value>({
  className,
  ...props
}: Omit<RadioGroupPrimitive.Props<Value>, 'className'> & { className?: string }) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn('flex flex-col gap-2.5', className)}
      {...props}
    />
  )
}

export function RadioGroupItem<Value>({
  className,
  ...props
}: Omit<Radio.Root.Props<Value>, 'className' | 'children'> & { className?: string }) {
  return (
    <Radio.Root
      data-slot="radio-group-item"
      className={cn(
        'group/radio fade-in-use hit-area-small inline-grid size-4.5 shrink-0 place-items-center rounded-full border border-input bg-background',
        'transition-[border-color,scale] duration-quick hover:border-muted-foreground active:scale-95',
        'data-checked:border-active data-invalid:border-destructive data-disabled:opacity-45',
        className,
      )}
      {...props}
    >
      {/* Faded by CSS alone, as in Checkbox. */}
      <span
        data-slot="radio-group-indicator"
        className="size-2.5 rounded-full bg-active transition-[opacity,scale] duration-quick ease-out group-data-unchecked/radio:scale-50 group-data-unchecked/radio:opacity-0"
      />
    </Radio.Root>
  )
}

/** A choice that needs a sentence or a price to decide. The whole card can be clicked. */
export function RadioCard<Value>({
  value,
  title,
  description,
  aside,
  disabled,
  className,
}: {
  value: Value
  title: ReactNode
  description?: ReactNode
  /** Sits at the end of the title line: a price or a short fact. */
  aside?: ReactNode
  disabled?: boolean
  className?: string
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the radio inside is the control
    <label
      data-slot="radio-card"
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-lg border border-border-strong bg-background p-3.5 text-sm',
        'transition-[border-color,background-color] duration-quick hover:border-input',
        'has-data-checked:border-active has-data-checked:bg-brand-soft',
        'has-data-disabled:cursor-not-allowed has-data-disabled:opacity-55',
        className,
      )}
    >
      <RadioGroupItem value={value} disabled={disabled} className="mt-[calc((1lh-(--spacing(4.5)))/2)]" />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-medium">{title}</span>
          {aside && <span className="tabular-nums">{aside}</span>}
        </span>
        {description && <span className="text-muted-foreground">{description}</span>}
      </span>
    </label>
  )
}
