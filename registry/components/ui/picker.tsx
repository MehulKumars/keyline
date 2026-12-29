'use client'

import { Combobox } from '@base-ui/react/combobox'
import { CheckIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { type ReactElement, type ReactNode, useMemo, useState } from 'react'
import { cn } from '@/lib/cn'

export interface PickerOption {
  value: string
  label: string
  icon?: ReactNode
  /** Something short at the end, such as a count. */
  hint?: ReactNode
  /** Other words that should find it. */
  keywords?: string[]
  disabled?: boolean
}

export interface PickerGroup {
  label: string
  items: PickerOption[]
}

interface Shared {
  items: PickerOption[] | PickerGroup[]
  /** The button that shows the choice and opens the list. */
  trigger?: ReactElement
  /** Where the list stands when it is opened by a key and not by the trigger. */
  anchor?: Combobox.Positioner.Props['anchor']
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Says what is being changed: "Change status". Also the spoken name. */
  placeholder?: string
  empty?: ReactNode
  /** Offers to make what was typed when no option has that name. */
  onCreate?: (label: string) => void
  /** 1 to 9 pick a row while nothing is typed. The numbers are shown. */
  numbered?: boolean
  /** Without a search box. For six options or fewer. */
  plain?: boolean
  side?: Combobox.Positioner.Props['side']
  align?: Combobox.Positioner.Props['align']
  className?: string
}

export type PickerProps = Shared &
  (
    | { multiple?: false; value: string | null; onValueChange: (value: string) => void; mixed?: never }
    | {
        multiple: true
        value: string[]
        onValueChange: (value: string[]) => void
        /** On for some of the selected things and off for others. Shown as a dash. */
        mixed?: string[]
      }
  )

const CREATE = '\0create'
const isGroups = (items: Shared['items']): items is PickerGroup[] => !!items[0] && 'items' in items[0]

/**
 * A short list with a search box that any button can open. For changing one thing about
 * something: who has it, which status, which labels. In a form use Combobox or Select.
 */
export function Picker(props: PickerProps) {
  const {
    items,
    trigger,
    anchor,
    open: openProp,
    onOpenChange,
    placeholder = 'Search',
    empty = 'Nothing matches.',
    onCreate,
    numbered,
    plain,
    side = 'bottom',
    align = 'start',
    className,
  } = props
  const [inner, setInner] = useState(false)
  const [query, setQuery] = useState('')
  const open = openProp ?? inner
  const setOpen = (next: boolean) => {
    if (!next) setQuery('')
    setInner(next)
    onOpenChange?.(next)
  }

  const flat = useMemo(() => (isGroups(items) ? items.flatMap((group) => group.items) : items), [items])
  const typed = query.trim()
  const known = flat.some((o) => o.label.toLocaleLowerCase() === typed.toLocaleLowerCase())
  const create: PickerOption | undefined =
    onCreate && typed && !known
      ? { value: CREATE, label: `Create “${typed}”`, icon: <PlusIcon /> }
      : undefined
  const shown = create
    ? isGroups(items)
      ? [...items, { label: '', items: [create] }]
      : [...items, create]
    : items

  const chosen = props.multiple
    ? flat.filter((o) => props.value.includes(o.value))
    : (flat.find((o) => o.value === props.value) ?? null)

  const pick = (next: PickerOption | PickerOption[] | null) => {
    const list = Array.isArray(next) ? next : next ? [next] : []
    if (list.some((o) => o.value === CREATE)) {
      onCreate?.(typed)
      setQuery('')
      if (!props.multiple) setOpen(false)
      return
    }
    if (props.multiple) props.onValueChange(list.map((o) => o.value))
    else if (list[0]) props.onValueChange(list[0].value)
  }

  const matches = (option: PickerOption, text: string) => {
    if (option.value === CREATE) return true
    const all = [option.label, ...(option.keywords ?? [])].join(' ').toLocaleLowerCase()
    return text
      .toLocaleLowerCase()
      .split(/\s+/)
      .every((word) => all.includes(word))
  }

  const row = (option: PickerOption) => {
    const mixed = props.multiple && props.mixed?.includes(option.value)
    const number = numbered && !query ? flat.indexOf(option) + 1 : 0
    return (
      <Combobox.Item
        key={option.value}
        value={option}
        disabled={option.disabled}
        className="group/row flex min-h-control-sm cursor-default select-none items-center gap-2.5 rounded-inner-1 px-2 py-1 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-45 pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0"
      >
        {props.multiple && option.value !== CREATE && (
          <span
            aria-hidden
            className={cn(
              'grid size-4 shrink-0 place-items-center rounded-xs border border-input text-primary-foreground group-data-selected/row:border-primary group-data-selected/row:bg-primary [&_svg]:size-3!',
              mixed && 'border-primary bg-primary',
            )}
          >
            {mixed ? (
              <MinusIcon weight="bold" />
            ) : (
              <Combobox.ItemIndicator>
                <CheckIcon weight="bold" />
              </Combobox.ItemIndicator>
            )}
          </span>
        )}
        {option.icon && (
          <span aria-hidden className="grid shrink-0 place-items-center text-muted-foreground">
            {option.icon}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{option.label}</span>
        {mixed && <span className="sr-only">, on for some</span>}
        {option.hint && <span className="text-muted-foreground text-xs tabular-nums">{option.hint}</span>}
        {!props.multiple && (
          <Combobox.ItemIndicator className="text-brand-text">
            <CheckIcon aria-hidden weight="bold" />
          </Combobox.ItemIndicator>
        )}
        {number > 0 && number < 10 && (
          <span aria-hidden className="w-3 text-right text-muted-foreground text-xs tabular-nums">
            {number}
          </span>
        )}
      </Combobox.Item>
    )
  }

  return (
    <Combobox.Root
      items={shown}
      multiple={props.multiple as false}
      value={chosen as PickerOption | null}
      onValueChange={(next) => pick(next as PickerOption | PickerOption[] | null)}
      isItemEqualToValue={(a: PickerOption, b: PickerOption) => a.value === b.value}
      itemToStringLabel={(option: PickerOption) => option.label}
      filter={matches}
      inputValue={query}
      onInputValueChange={(text, details) => {
        // Picking writes the label into the box. The box is only for searching here.
        if (details.reason === 'input-change' || details.reason === 'input-clear') setQuery(text)
      }}
      open={open}
      onOpenChange={setOpen}
      // Without a choice Enter takes the first row right away. With one it keeps the choice and closes.
      // The type only knows true, which waits until something is typed.
      autoHighlight={!props.multiple && chosen ? true : ('always' as unknown as boolean)}
    >
      {/* A combobox is not named by its text, a button is, and the box to type in is inside the popup. */}
      {trigger && <Combobox.Trigger role="button" render={trigger} data-slot="picker-trigger" />}
      <Combobox.Portal>
        <Combobox.Positioner
          anchor={anchor}
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Combobox.Popup
            data-slot="picker"
            aria-label={placeholder}
            className={cn(
              '[--outer-radius:var(--radius-lg)] flex max-h-[min(22rem,var(--available-height))] w-60 max-w-(--available-width) flex-col rounded-lg bg-popover text-popover-foreground shadow-md outline-none',
              'origin-(--transform-origin) transition-[opacity,scale] duration-quick ease-out data-ending-style:duration-press',
              'data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:scale-100!',
              className,
            )}
          >
            <div className={plain ? 'sr-only' : 'border-b px-3'}>
              <Combobox.Input
                aria-label={placeholder}
                placeholder={placeholder}
                className="h-control-md w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground pointer-coarse:h-11"
                onKeyDown={(event) => {
                  const option = flat[Number(event.key) - 1]
                  if (!numbered || query || !/^[1-9]$/.test(event.key) || !option || option.disabled) return
                  event.preventDefault()
                  if (props.multiple)
                    pick(
                      props.value.includes(option.value)
                        ? (chosen as PickerOption[]).filter((o) => o.value !== option.value)
                        : [...(chosen as PickerOption[]), option],
                    )
                  else {
                    pick(option)
                    setOpen(false)
                  }
                }}
              />
            </div>
            <Combobox.Empty>
              <p className="px-3 py-5 text-center text-muted-foreground text-sm">{empty}</p>
            </Combobox.Empty>
            <Combobox.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0">
              {isGroups(shown)
                ? (group: PickerGroup) => (
                    <Combobox.Group key={group.label} items={group.items} className="not-first:mt-1">
                      {group.label && (
                        <Combobox.GroupLabel className="px-2 pt-1.5 pb-1 font-medium text-muted-foreground text-xs">
                          {group.label}
                        </Combobox.GroupLabel>
                      )}
                      <Combobox.Collection>{row}</Combobox.Collection>
                    </Combobox.Group>
                  )
                : row}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
