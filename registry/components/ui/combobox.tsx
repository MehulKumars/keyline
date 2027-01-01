'use client'

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import { CaretDownIcon, CheckIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useRef } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export interface ComboboxOption {
  value: string
  label: string
}

interface Shared {
  items: readonly ComboboxOption[]
  placeholder?: string
  /** Shown when nothing matches what was typed. */
  emptyText?: ReactNode
  disabled?: boolean
  name?: string
  required?: boolean
  className?: string
  'aria-label'?: string
}

export type ComboboxProps =
  | (Shared & {
      multiple?: false
      value?: ComboboxOption | null
      defaultValue?: ComboboxOption | null
      onValueChange?: (value: ComboboxOption | null) => void
    })
  | (Shared & {
      multiple: true
      value?: ComboboxOption[]
      defaultValue?: ComboboxOption[]
      onValueChange?: (value: ComboboxOption[]) => void
    })

const groupClass = /* @__PURE__ */ cn(
  controlClass,
  'flex min-h-control-md w-full min-w-0 items-center gap-1 pr-1',
  'has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:-outline-offset-1',
  'has-[input[data-invalid]]:border-destructive has-[input:disabled]:bg-muted has-[input:disabled]:opacity-55',
)
const inputClass =
  'h-[calc(var(--control-md)-2px)] min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground focus-visible:outline-none'
const buttonClass =
  'hit-area grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground'

const sameOption = (a: ComboboxOption, b: ComboboxOption) => a.value === b.value

/** A list you can search by typing. Single choice, or many shown as chips. */
export function Combobox({
  items,
  placeholder,
  emptyText = 'Nothing matches.',
  className,
  ...props
}: ComboboxProps) {
  const anchor = useRef<HTMLDivElement>(null)
  const { 'aria-label': label, ...root } = props
  return (
    // The two shapes of value are kept apart by ComboboxProps.
    <ComboboxPrimitive.Root
      items={items}
      isItemEqualToValue={sameOption}
      {...(root as object)}
      multiple={props.multiple}
    >
      <ComboboxPrimitive.InputGroup ref={anchor} data-slot="combobox" className={cn(groupClass, className)}>
        {props.multiple ? (
          <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-[0.1875rem] pl-[0.1875rem]">
            <ComboboxPrimitive.Value>
              {(chosen: ComboboxOption[]) => (
                <>
                  {chosen.map((item) => (
                    <ComboboxPrimitive.Chip
                      key={item.value}
                      className="flex h-[calc(var(--control-md)-0.5rem)] max-w-full items-center gap-1 rounded-sm bg-secondary pr-0.5 pl-2 text-secondary-foreground outline-none data-highlighted:bg-brand-soft"
                    >
                      <span className="truncate">{item.label}</span>
                      <ComboboxPrimitive.ChipRemove
                        aria-label={`Remove ${item.label}`}
                        className={buttonClass}
                      >
                        <XIcon className="size-3" />
                      </ComboboxPrimitive.ChipRemove>
                    </ComboboxPrimitive.Chip>
                  ))}
                  <ComboboxPrimitive.Input
                    aria-label={label}
                    placeholder={chosen.length ? '' : placeholder}
                    className={cn(inputClass, 'h-[calc(var(--control-md)-0.5rem)] min-w-20 pl-2')}
                  />
                </>
              )}
            </ComboboxPrimitive.Value>
          </ComboboxPrimitive.Chips>
        ) : (
          <ComboboxPrimitive.Input
            aria-label={label}
            placeholder={placeholder}
            className={cn(inputClass, 'pl-3')}
          />
        )}
        <ComboboxPrimitive.Clear aria-label="Clear" className={buttonClass}>
          <XIcon className="size-3.5" />
        </ComboboxPrimitive.Clear>
        <ComboboxPrimitive.Trigger aria-label="Show options" className={buttonClass}>
          <CaretDownIcon className="size-4" />
        </ComboboxPrimitive.Trigger>
      </ComboboxPrimitive.InputGroup>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner anchor={anchor} sideOffset={6} className="z-50 outline-none">
          <ComboboxPrimitive.Popup
            data-slot="combobox-content"
            className={cn(
              '[--outer-radius:var(--radius-lg)] w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg bg-popover text-popover-foreground shadow-md outline-none',
              'transition-[opacity,scale] duration-base ease-out data-ending-style:duration-press',
              'data-ending-style:scale-[0.97] data-starting-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:opacity-0',
              'motion-reduce:scale-100!',
            )}
          >
            <ComboboxPrimitive.Empty>
              <div className="px-3 py-4 text-center text-muted-foreground text-sm">{emptyText}</div>
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List className="max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain p-1 data-empty:p-0">
              {(item: ComboboxOption) => (
                <ComboboxPrimitive.Item
                  key={item.value}
                  value={item}
                  className="flex min-h-control-sm cursor-pointer select-none items-center gap-3 rounded-inner-1 py-1 pr-[calc(--spacing(2)-1px)] pl-[calc(--spacing(2)+1px)] text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground pointer-coarse:min-h-11"
                >
                  <span className="min-w-0 flex-1">{item.label}</span>
                  <span className="grid size-4 shrink-0 place-items-center text-brand-text">
                    <ComboboxPrimitive.ItemIndicator>
                      <CheckIcon weight="bold" className="size-4" />
                    </ComboboxPrimitive.ItemIndicator>
                  </span>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  )
}
