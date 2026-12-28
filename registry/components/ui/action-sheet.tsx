'use client'

import type { Icon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { cn } from '@/lib/cn'

/** Choices for one thing, from the bottom of the screen. It is a Drawer, so it drags away. */
export const ActionSheet = Drawer
export const ActionSheetTrigger = DrawerTrigger

export function ActionSheetContent({
  title,
  description,
  media,
  cancel = 'Cancel',
  children,
  className,
  ...props
}: Omit<ComponentProps<typeof DrawerContent>, 'title'> & {
  /** What the choices are about: the name of the photo, not "Options". */
  title: ReactNode
  description?: ReactNode
  /** A small picture of the thing, so it is clear which one was pressed. */
  media?: ReactNode
  cancel?: string
}) {
  return (
    <DrawerContent data-slot="action-sheet" className={className} {...props}>
      <div className="flex items-center gap-3 pl-5 has-[>[data-slot=drawer-header]:only-child]:pl-0">
        {media}
        <DrawerHeader className={cn('min-w-0 flex-1 gap-0.5', media && 'pl-0')}>
          <DrawerTitle className="truncate text-base">{title}</DrawerTitle>
          {description && <DrawerDescription>{description}</DrawerDescription>}
        </DrawerHeader>
      </div>
      <div className="grid min-h-0 touch-auto gap-3 overflow-y-auto overscroll-contain px-4 pt-1 pb-3">
        {children}
      </div>
      <div className="shrink-0 px-4 pb-[max(1rem,calc(var(--safe-bottom,env(safe-area-inset-bottom,0px))+0.5rem))]">
        <DrawerClose render={<Button variant="outline" size="lg" />} className="w-full">
          {cancel}
        </DrawerClose>
      </div>
    </DrawerContent>
  )
}

/** Choices that belong together. Give the one that destroys something a group of its own. */
export function ActionSheetGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="action-sheet-group"
      className={cn('divide-y divide-border overflow-hidden rounded-lg bg-muted', className)}
      {...props}
    />
  )
}

/** One choice. Pressing it runs `onClick` and closes the sheet. */
export function ActionSheetItem({
  className,
  icon: Glyph,
  description,
  destructive,
  children,
  ...props
}: Omit<ComponentProps<'button'>, 'ref'> & {
  icon?: Icon
  /** What will happen, or why it cannot be chosen right now. */
  description?: ReactNode
  destructive?: boolean
}) {
  return (
    <DrawerClose
      data-slot="action-sheet-item"
      className={cn(
        'group/action flex min-h-13 w-full items-center gap-3 px-4 py-2.5 text-left font-medium text-base -outline-offset-2',
        'transition-colors duration-quick not-data-disabled:hover:bg-accent not-data-disabled:active:bg-accent',
        destructive && 'text-destructive-text',
        className,
      )}
      {...props}
    >
      {Glyph && (
        <Glyph
          aria-hidden
          className={cn(
            'size-5 shrink-0 group-data-disabled/action:opacity-45',
            !destructive && 'text-muted-foreground',
          )}
        />
      )}
      <span className="grid min-w-0 flex-1">
        {/* The reason below stays readable. */}
        <span className="break-words group-data-disabled/action:opacity-45">{children}</span>
        {description && <span className="font-normal text-muted-foreground text-sm">{description}</span>}
      </span>
    </DrawerClose>
  )
}
