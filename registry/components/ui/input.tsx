'use client'

import { Input as InputPrimitive } from '@base-ui/react/input'
import { cn } from '@/lib/cn'

/** The outline every form control shares, so they look like one family and line up in a row. */
export const controlClass = [
  'rounded-md border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground',
  'transition-[border-color] duration-quick hover:border-muted-foreground',
  'focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-1',
  'data-invalid:border-destructive aria-invalid:border-destructive',
  'disabled:bg-muted disabled:opacity-55 disabled:hover:border-input data-disabled:bg-muted data-disabled:opacity-55 data-disabled:hover:border-input',
].join(' ')

export type InputProps = Omit<InputPrimitive.Props, 'className'> & { className?: string }

/** One line of text. Inside a Field it picks up the label, description and error by itself. */
export function Input({ className, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(controlClass, 'h-control-md w-full min-w-0 px-3', className)}
      {...props}
    />
  )
}
