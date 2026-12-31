'use client'

import { Select as SelectPrimitive } from '@base-ui/react/select'
import { CaretDownIcon, CaretUpDownIcon, CaretUpIcon, CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/** Pass `items` (value and label pairs) so the trigger shows the label, not the raw value. */
export function Select<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple>,
) {
  return <SelectPrimitive.Root {...props} />
}

export function SelectTrigger({
  className,
  placeholder,
  ...props
}: Omit<SelectPrimitive.Trigger.Props, 'className' | 'children'> & {
  className?: string
  placeholder?: string
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        controlClass,
        'flex h-control-md w-full min-w-0 cursor-pointer select-none items-center justify-between gap-2 pr-2.5 pl-3 text-left',
        'data-popup-open:border-muted-foreground',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.Value
        placeholder={placeholder}
        className="flex min-w-0 flex-1 items-center gap-2 truncate data-placeholder:text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0"
      />
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground">
        <CaretUpDownIcon className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

const arrowClass =
  'z-10 flex h-6 w-full cursor-default items-center justify-center bg-popover text-muted-foreground'

export function SelectContent({
  className,
  children,
  ...props
}: Omit<SelectPrimitive.Popup.Props, 'className'> & { className?: string }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner className="z-50 outline-none" sideOffset={6} alignItemWithTrigger={false}>
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            '[--outer-radius:var(--radius-lg)] relative min-w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg bg-popover text-popover-foreground shadow-md outline-none',
            'transition-[opacity,scale] duration-base ease-out data-ending-style:duration-press',
            'data-ending-style:scale-[0.97] data-starting-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:opacity-0',
            'motion-reduce:scale-100!',
            className,
          )}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow className={cn(arrowClass, 'absolute top-0 rounded-t-lg')}>
            <CaretUpIcon className="size-3.5" />
          </SelectPrimitive.ScrollUpArrow>
          <SelectPrimitive.List className="max-h-[min(18rem,var(--available-height))] scroll-py-6 overflow-y-auto overscroll-contain p-1">
            {children}
          </SelectPrimitive.List>
          <SelectPrimitive.ScrollDownArrow className={cn(arrowClass, 'absolute bottom-0 rounded-b-lg')}>
            <CaretDownIcon className="size-3.5" />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({
  className,
  children,
  ...props
}: Omit<SelectPrimitive.Item.Props, 'className'> & { className?: string }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        'flex min-h-control-sm cursor-pointer select-none items-center gap-3 rounded-inner-1 py-1 pr-[calc(--spacing(2)-1px)] pl-[calc(--spacing(2)+1px)] text-sm outline-none',
        'data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45',
        'pointer-coarse:min-h-11',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
        {children}
      </SelectPrimitive.ItemText>
      <span className="grid size-4 shrink-0 place-items-center text-brand-text">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon weight="bold" className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

export function SelectGroup(props: SelectPrimitive.Group.Props) {
  return <SelectPrimitive.Group {...props} />
}

export function SelectGroupLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof SelectPrimitive.GroupLabel>, 'className'> & { className?: string }) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={cn(
        'pt-2 pr-2 pb-1 pl-[calc(--spacing(2)+1px)] font-medium text-muted-foreground text-xs',
        className,
      )}
      {...props}
    />
  )
}

export function SelectSeparator({ className }: { className?: string }) {
  return <SelectPrimitive.Separator className={cn('-mx-1 my-1 h-px bg-border', className)} />
}
