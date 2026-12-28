'use client'

import { Menubar as MenubarPrimitive } from '@base-ui/react/menubar'
import type { ComponentProps } from 'react'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'

/** The row of menus at the top of an editor. Arrow keys go along it, and open menus follow the pointer. */
export function Menubar({
  className,
  ...props
}: Omit<MenubarPrimitive.Props, 'className'> & { className?: string }) {
  return (
    <MenubarPrimitive
      data-slot="menubar"
      className={cn('no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto', className)}
      {...props}
    />
  )
}

export function MenubarTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof DropdownMenuTrigger>, 'className'> & { className?: string }) {
  return (
    <DropdownMenuTrigger
      data-slot="menubar-trigger"
      className={cn(
        'hit-area flex h-control-sm shrink-0 select-none items-center rounded-sm px-2.5 text-sm -outline-offset-2',
        'hover:bg-accent data-popup-open:bg-accent data-popup-open:text-accent-foreground data-disabled:opacity-45',
        className,
      )}
      {...props}
    />
  )
}

export function MenubarContent({ sideOffset = 4, ...props }: ComponentProps<typeof DropdownMenuContent>) {
  return <DropdownMenuContent sideOffset={sideOffset} {...props} />
}

// Everything inside a menu is the same as in a dropdown menu, so the two cannot drift apart.
export {
  DropdownMenu as MenubarMenu,
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuItem as MenubarItem,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSeparator as MenubarSeparator,
  DropdownMenuShortcut as MenubarShortcut,
  DropdownMenuSub as MenubarSub,
  DropdownMenuSubContent as MenubarSubContent,
  DropdownMenuSubTrigger as MenubarSubTrigger,
}
