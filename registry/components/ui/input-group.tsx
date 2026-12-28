'use client'

import { Input as InputPrimitive } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { Button, type ButtonProps } from '@/components/ui/button'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/** One outline around an input and what belongs to it: an icon, a unit or a button. */
export function InputGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add its own box and legend rules
    <div
      role="group"
      data-slot="input-group"
      className={cn(
        controlClass,
        'flex h-control-md w-full min-w-0 items-center',
        'has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:-outline-offset-1',
        'has-[input[data-invalid]]:border-destructive has-[input[aria-invalid=true]]:border-destructive',
        'has-[input:disabled]:bg-muted has-[input:disabled]:opacity-55',
        className,
      )}
      {...props}
    />
  )
}

export function InputGroupInput({
  className,
  ...props
}: Omit<InputPrimitive.Props, 'className'> & { className?: string }) {
  return (
    <InputPrimitive
      data-slot="input-group-input"
      className={cn(
        'h-full w-full min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-muted-foreground focus-visible:outline-none',
        'not-first:pl-2 not-last:pr-2',
        className,
      )}
      {...props}
    />
  )
}

/** An icon or short text before or after the input. Clicking it puts the cursor in the input. */
export function InputGroupAddon({ className, onPointerDown, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="input-group-addon"
      className={cn(
        'flex shrink-0 cursor-text select-none items-center text-muted-foreground first:pl-3 last:pr-3 [&_svg]:size-4',
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        event.preventDefault()
        event.currentTarget.parentElement?.querySelector('input')?.focus()
      }}
      {...props}
    />
  )
}

/** A small button inside the outline. Give icon-only ones an `aria-label`. */
export function InputGroupButton({ className, variant = 'ghost', size = 'sm', ...props }: ButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        'h-[calc(100%-0.375rem)] shrink-0 rounded-sm first:ml-[0.1875rem] last:mr-[0.1875rem]',
        size === 'icon-sm' && 'aspect-square w-auto',
        className,
      )}
      {...props}
    />
  )
}
