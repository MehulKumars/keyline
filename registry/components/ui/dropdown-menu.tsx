'use client'

import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { CaretRightIcon, CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { menuStyles } from '@/lib/menu-styles'

export function DropdownMenu<Payload>(props: MenuPrimitive.Root.Props<Payload>) {
  return <MenuPrimitive.Root {...props} />
}

export function DropdownMenuTrigger<Payload>(props: MenuPrimitive.Trigger.Props<Payload>) {
  return <MenuPrimitive.Trigger {...props} />
}

export function DropdownMenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />
}

export function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup {...props} />
}

export function DropdownMenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot {...props} />
}

type Styled<T> = Omit<T, 'className'> & { className?: string }

export function DropdownMenuContent({
  className,
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  alignOffset,
  container,
  ...props
}: Styled<MenuPrimitive.Popup.Props> &
  Pick<MenuPrimitive.Positioner.Props, 'side' | 'align' | 'sideOffset' | 'alignOffset'> & {
    /** Where the menu is drawn. Only needed inside something that fills the screen. */
    container?: MenuPrimitive.Portal.Props['container']
  }) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        className="z-50 outline-none"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(menuStyles.popup, className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export function DropdownMenuItem({
  className,
  variant,
  inset,
  ...props
}: Styled<MenuPrimitive.Item.Props> & {
  /** Colours this item only. Put it last, after a separator. */
  variant?: 'destructive'
  /** Lines the label up with checkbox and radio items. */
  inset?: boolean
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(
        menuStyles.item,
        variant === 'destructive' && menuStyles.destructive,
        inset && menuStyles.inset,
        className,
      )}
      {...props}
    />
  )
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: Styled<MenuPrimitive.CheckboxItem.Props>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(menuStyles.item, menuStyles.checkable, className)}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator className={menuStyles.indicator}>
        <CheckIcon weight="bold" />
      </MenuPrimitive.CheckboxItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: Styled<MenuPrimitive.RadioItem.Props>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(menuStyles.item, menuStyles.checkable, className)}
      {...props}
    >
      <MenuPrimitive.RadioItemIndicator className={menuStyles.indicator}>
        <span className="size-1.5 rounded-full bg-current" />
      </MenuPrimitive.RadioItemIndicator>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

/** A heading for a group of items. Must sit inside DropdownMenuGroup or DropdownMenuRadioGroup. */
export function DropdownMenuLabel({ className, ...props }: Styled<MenuPrimitive.GroupLabel.Props>) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn(menuStyles.label, className)}
      {...props}
    />
  )
}

export function DropdownMenuSeparator({
  className,
  ...props
}: Styled<ComponentProps<typeof MenuPrimitive.Separator>>) {
  return <MenuPrimitive.Separator className={cn(menuStyles.separator, className)} {...props} />
}

/** The keys that do the same thing. Showing them does not bind them. */
export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="dropdown-menu-shortcut" className={cn(menuStyles.shortcut, className)} {...props} />
}

export function DropdownMenuSubTrigger({
  className,
  children,
  inset,
  ...props
}: Styled<MenuPrimitive.SubmenuTrigger.Props> & { inset?: boolean }) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(menuStyles.item, inset && menuStyles.inset, className)}
      {...props}
    >
      {children}
      <CaretRightIcon className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

export function DropdownMenuSubContent({ className, ...props }: Styled<MenuPrimitive.Popup.Props>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner className="z-50 outline-none" sideOffset={4} alignOffset={-4}>
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-sub-content"
          className={cn(menuStyles.popup, className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}
