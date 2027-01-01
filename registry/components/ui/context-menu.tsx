'use client'

import { ContextMenu as MenuPrimitive } from '@base-ui/react/context-menu'
import { CaretRightIcon, CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { menuStyles } from '@/lib/menu-styles'

export function ContextMenu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

export function ContextMenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger {...props} />
}

export function ContextMenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />
}

export function ContextMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup {...props} />
}

export function ContextMenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot {...props} />
}

type Styled<T> = Omit<T, 'className'> & { className?: string }

export function ContextMenuContent({ className, ...props }: Styled<MenuPrimitive.Popup.Props>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner className="z-50 outline-none">
        <MenuPrimitive.Popup
          data-slot="context-menu-content"
          className={cn(menuStyles.popup, className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export function ContextMenuItem({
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
      data-slot="context-menu-item"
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

export function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: Styled<MenuPrimitive.CheckboxItem.Props>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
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

export function ContextMenuRadioItem({
  className,
  children,
  ...props
}: Styled<MenuPrimitive.RadioItem.Props>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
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

/** A heading for a group of items. Must sit inside ContextMenuGroup or ContextMenuRadioGroup. */
export function ContextMenuLabel({ className, ...props }: Styled<MenuPrimitive.GroupLabel.Props>) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      className={cn(menuStyles.label, className)}
      {...props}
    />
  )
}

export function ContextMenuSeparator({
  className,
  ...props
}: Styled<ComponentProps<typeof MenuPrimitive.Separator>>) {
  return <MenuPrimitive.Separator className={cn(menuStyles.separator, className)} {...props} />
}

/** The keys that do the same thing. Showing them does not bind them. */
export function ContextMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="context-menu-shortcut" className={cn(menuStyles.shortcut, className)} {...props} />
}

export function ContextMenuSubTrigger({
  className,
  children,
  inset,
  ...props
}: Styled<MenuPrimitive.SubmenuTrigger.Props> & { inset?: boolean }) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      className={cn(menuStyles.item, inset && menuStyles.inset, className)}
      {...props}
    >
      {children}
      <CaretRightIcon className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

export function ContextMenuSubContent({ className, ...props }: Styled<MenuPrimitive.Popup.Props>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner className="z-50 outline-none" sideOffset={4} alignOffset={-4}>
        <MenuPrimitive.Popup
          data-slot="context-menu-sub-content"
          className={cn(menuStyles.popup, className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}
