'use client'

import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu'
import { CaretDownIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

type Styled<T> = Omit<T, 'className'> & { className?: string }

const top =
  'inline-flex h-control-md cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-md px-3 font-medium text-sm transition-colors duration-quick hover:bg-accent data-popup-open:bg-accent data-active:text-brand-text'

/** The header menu. One panel is shared and changes size as you move between items. */
export function NavigationMenu({
  className,
  children,
  ...props
}: Styled<NavigationMenuPrimitive.Root.Props>) {
  return (
    <NavigationMenuPrimitive.Root data-slot="navigation-menu" className={cn('min-w-0', className)} {...props}>
      {children}
      <NavigationMenuPrimitive.Portal>
        <NavigationMenuPrimitive.Positioner
          sideOffset={8}
          // The words in the panel start under the word that opened it.
          align="start"
          alignOffset={-6}
          collisionPadding={8}
          className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-base ease-out data-instant:transition-none before:absolute before:inset-x-0 before:-top-2 before:h-2"
        >
          <NavigationMenuPrimitive.Popup
            className={cn(
              'relative h-(--popup-height) w-(--popup-width) max-w-full rounded-lg bg-popover text-popover-foreground shadow-md',
              'origin-(--transform-origin) transition-[opacity,scale,width,height] duration-base ease-out data-ending-style:duration-press',
              'data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-[opacity]',
            )}
          >
            <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </NavigationMenuPrimitive.Portal>
    </NavigationMenuPrimitive.Root>
  )
}

export function NavigationMenuList({ className, ...props }: Styled<NavigationMenuPrimitive.List.Props>) {
  return <NavigationMenuPrimitive.List className={cn('flex items-center gap-0.5', className)} {...props} />
}

export function NavigationMenuItem(props: NavigationMenuPrimitive.Item.Props) {
  return <NavigationMenuPrimitive.Item {...props} />
}

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: Styled<NavigationMenuPrimitive.Trigger.Props>) {
  return (
    <NavigationMenuPrimitive.Trigger className={cn(top, 'group', className)} {...props}>
      {children}
      <CaretDownIcon
        aria-hidden
        className="size-3 text-muted-foreground transition-[rotate] duration-base ease-out group-data-popup-open:rotate-180"
      />
    </NavigationMenuPrimitive.Trigger>
  )
}

export function NavigationMenuContent({
  className,
  ...props
}: Styled<NavigationMenuPrimitive.Content.Props>) {
  return (
    <NavigationMenuPrimitive.Content
      className={cn(
        'h-full w-max max-w-[calc(100vw-1rem)] p-2 [--outer-radius:var(--radius-lg)]',
        'transition-[opacity,translate] duration-base ease-out data-ending-style:opacity-0 data-starting-style:opacity-0',
        'data-starting-style:data-[activation-direction=left]:-translate-x-6 data-starting-style:data-[activation-direction=right]:translate-x-6',
        'data-ending-style:data-[activation-direction=left]:translate-x-6 data-ending-style:data-[activation-direction=right]:-translate-x-6',
        'motion-reduce:translate-none',
        className,
      )}
      {...props}
    />
  )
}

/** A link inside a panel: a title with a line under it that says what is there. */
export function NavigationMenuLink({
  className,
  title,
  description,
  children,
  ...props
}: Styled<NavigationMenuPrimitive.Link.Props> & { description?: string }) {
  return (
    <NavigationMenuPrimitive.Link
      className={cn(
        'grid gap-0.5 rounded-inner-2 p-2.5 text-sm transition-colors duration-quick hover:bg-accent',
        className,
      )}
      {...props}
    >
      {title && <span className="font-medium">{title}</span>}
      {description && <span className="text-muted-foreground">{description}</span>}
      {children}
    </NavigationMenuPrimitive.Link>
  )
}

/** A top-level item that goes straight to a page, with no panel. */
export function NavigationMenuTopLink({ className, ...props }: Styled<NavigationMenuPrimitive.Link.Props>) {
  return <NavigationMenuPrimitive.Link className={cn(top, className)} {...props} />
}
