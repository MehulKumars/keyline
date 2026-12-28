'use client'

import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field'
import { ArrowsHorizontalIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { type ReactNode, useId } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export type NumberFieldProps = Omit<NumberFieldPrimitive.Root.Props, 'className'> & {
  className?: string
  /** Visible label. Drag it sideways to change the number. */
  label?: ReactNode
  'aria-label'?: string
}

const stepClass =
  'grid h-full w-control-md shrink-0 cursor-pointer select-none place-items-center text-muted-foreground transition-[background-color,color] duration-quick hover:bg-accent hover:text-foreground active:bg-secondary-hover data-disabled:pointer-events-none data-disabled:opacity-35'

/** A number with step buttons. Arrow keys step, and the label can be dragged. */
export function NumberField({ className, label, id, 'aria-label': ariaLabel, ...props }: NumberFieldProps) {
  const own = useId()
  const inputId = id ?? own
  return (
    <NumberFieldPrimitive.Root
      id={inputId}
      data-slot="number-field"
      className={cn('grid w-36 gap-1.5', className)}
      {...props}
    >
      {label && (
        <NumberFieldPrimitive.ScrubArea className="w-fit cursor-ew-resize select-none">
          <label htmlFor={inputId} className="cursor-ew-resize font-medium text-sm">
            {label}
          </label>
          <NumberFieldPrimitive.ScrubAreaCursor className="text-foreground drop-shadow">
            <ArrowsHorizontalIcon weight="bold" className="size-4" />
          </NumberFieldPrimitive.ScrubAreaCursor>
        </NumberFieldPrimitive.ScrubArea>
      )}
      <NumberFieldPrimitive.Group
        className={cn(
          controlClass,
          'flex h-control-md items-stretch overflow-hidden',
          'has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:-outline-offset-1',
          'has-[input[data-invalid]]:border-destructive',
        )}
      >
        <NumberFieldPrimitive.Decrement className={cn(stepClass, 'border-border border-r')}>
          <MinusIcon className="size-3.5" />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Input
          aria-label={ariaLabel}
          className="w-full min-w-0 flex-1 bg-transparent px-1 text-center tabular-nums outline-none focus-visible:outline-none"
        />
        <NumberFieldPrimitive.Increment className={cn(stepClass, 'border-border border-l')}>
          <PlusIcon className="size-3.5" />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  )
}
