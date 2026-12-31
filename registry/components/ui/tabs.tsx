'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { createContext, use } from 'react'
import { cn } from '@/lib/cn'

type Look = 'underline' | 'pill'
const LookContext = /* @__PURE__ */ createContext<Look>('underline')
type Styled<T> = Omit<T, 'className'> & { className?: string }

export function Tabs({ className, ...props }: Styled<TabsPrimitive.Root.Props>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn('grid gap-4', className)} {...props} />
}

/** `underline` for sections of a page, `pill` for switching a view inside a toolbar or card. */
export function TabsList({
  className,
  children,
  variant = 'underline',
  ...props
}: Styled<TabsPrimitive.List.Props> & { variant?: Look }) {
  return (
    <LookContext value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        className={cn(
          'no-scrollbar relative isolate flex max-w-full overflow-x-auto',
          variant === 'underline'
            ? 'gap-1 shadow-[inset_0_-1px_0_var(--border)]'
            : 'h-control-md w-fit gap-0.5 rounded-md bg-accent p-[0.1875rem] dark:bg-muted pointer-coarse:h-auto',
          className,
        )}
        {...props}
      >
        {children}
        <TabsPrimitive.Indicator
          data-slot="tabs-indicator"
          renderBeforeHydration
          className={cn(
            'absolute left-0 -z-10 w-(--active-tab-width) translate-x-(--active-tab-left) transition-[translate,width] duration-base ease-out motion-reduce:transition-none',
            variant === 'underline'
              ? 'bottom-0 h-0.5 rounded-full bg-active'
              : 'top-[0.1875rem] h-(--active-tab-height) rounded-sm bg-background shadow-sm dark:bg-accent',
          )}
        />
      </TabsPrimitive.List>
    </LookContext>
  )
}

export function TabsTab({ className, ...props }: Styled<TabsPrimitive.Tab.Props>) {
  const look = use(LookContext)
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(
        'inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap px-3 font-medium text-muted-foreground text-sm -outline-offset-2 transition-colors duration-quick',
        'hover:text-foreground data-active:text-foreground data-disabled:opacity-45 [&_svg]:size-4',
        look === 'underline' ? 'h-control-md' : 'h-full rounded-sm',
        'pointer-coarse:min-h-11',
        className,
      )}
      {...props}
    />
  )
}

export function TabsPanel({ className, ...props }: Styled<TabsPrimitive.Panel.Props>) {
  return <TabsPrimitive.Panel data-slot="tabs-panel" className={cn('text-sm', className)} {...props} />
}
