'use client'

import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cn } from '@/lib/cn'

/** On or off, and it takes effect at once. */
export function Switch({
  className,
  ...props
}: Omit<SwitchPrimitive.Root.Props, 'className'> & { className?: string }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'fade-in-use hit-area-small inline-flex h-5 w-9 shrink-0 rounded-full bg-input p-0.5',
        'transition-[background-color] duration-quick data-checked:bg-active data-disabled:opacity-45',
        'data-invalid:outline-2 data-invalid:outline-destructive',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="size-4 rounded-full bg-background shadow-xs data-checked:bg-active-foreground dark:not-forced-colors:not-data-checked:bg-foreground transition-[translate] duration-quick ease-out data-checked:translate-x-4 rtl:data-checked:-translate-x-4 motion-reduce:transition-none"
      />
    </SwitchPrimitive.Root>
  )
}
