'use client'

import { useRender } from '@base-ui/react/use-render'
import { SidebarSimpleIcon } from '@phosphor-icons/react'
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from 'react'
import { Button, type ButtonProps } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

interface SidebarState {
  /** Icons only. Always false on a phone. */
  collapsed: boolean
  isPhone: boolean
  /** The sheet on a phone. */
  openOnPhone: boolean
  setOpenOnPhone: (open: boolean) => void
  toggle: () => void
}

const SidebarContext = createContext<SidebarState | null>(null)

export function useSidebar() {
  const state = use(SidebarContext)
  if (!state) throw new Error('useSidebar needs a SidebarProvider above it')
  return state
}

const PHONE = '(max-width: 767px)'
const watch = (changed: () => void) => {
  const query = window.matchMedia(PHONE)
  query.addEventListener('change', changed)
  return () => query.removeEventListener('change', changed)
}

export function SidebarProvider({
  children,
  className,
  defaultCollapsed = false,
  storageKey = 'sidebar-collapsed',
  ...props
}: ComponentProps<'div'> & { defaultCollapsed?: boolean; storageKey?: string }) {
  const isPhone = useSyncExternalStore(
    watch,
    () => window.matchMedia(PHONE).matches,
    () => false,
  )
  const [wide, setWide] = useState(defaultCollapsed)
  const [openOnPhone, setOpenOnPhone] = useState(false)

  // Read after mounting, so server and first client render agree. Storage can be blocked.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) setWide(saved === 'true')
    } catch {}
  }, [storageKey])

  const toggle = useCallback(() => {
    if (isPhone) return setOpenOnPhone((open) => !open)
    setWide((value) => {
      try {
        localStorage.setItem(storageKey, String(!value))
      } catch {}
      return !value
    })
  }, [isPhone, storageKey])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey
      )
        return
      // In a text editor these keys mean bold.
      if (event.key.toLowerCase() !== 'b' || (event.target as HTMLElement).isContentEditable) return
      event.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  return (
    <SidebarContext value={{ collapsed: !isPhone && wide, isPhone, openOnPhone, setOpenOnPhone, toggle }}>
      <TooltipProvider>
        <div data-slot="sidebar-provider" className={cn('flex min-h-dvh w-full', className)} {...props}>
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext>
  )
}

export function Sidebar({
  children,
  className,
  label = 'Main',
  ...props
}: ComponentProps<'nav'> & { label?: string }) {
  const { collapsed, isPhone, openOnPhone, setOpenOnPhone } = useSidebar()
  const nav = (
    <nav
      aria-label={label}
      data-slot="sidebar"
      data-collapsed={collapsed || undefined}
      className={cn(
        'flex min-h-0 flex-col bg-sidebar text-sidebar-foreground',
        isPhone
          ? 'h-full'
          : [
              // The server does not know the width, so a phone hides this one until the script has run.
              'sticky top-0 h-dvh shrink-0 border-sidebar-border border-r max-[767px]:hidden',
              collapsed ? 'w-[max(--spacing(14),calc(var(--control-md)+--spacing(4)+1px))]' : 'w-60',
            ],
        className,
      )}
      {...props}
    >
      {children}
    </nav>
  )
  if (!isPhone) return nav
  return (
    <Sheet open={openOnPhone} onOpenChange={setOpenOnPhone}>
      <SheetContent side="left" showClose={false} className="w-64 overflow-hidden bg-sidebar">
        <SheetTitle className="sr-only">{label}</SheetTitle>
        {nav}
      </SheetContent>
    </Sheet>
  )
}

export function SidebarTrigger({ className, onClick, ...props }: ButtonProps) {
  const { toggle, collapsed, isPhone, openOnPhone } = useSidebar()
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      aria-expanded={isPhone ? openOnPhone : !collapsed}
      className={className}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) toggle()
      }}
      {...props}
    >
      <SidebarSimpleIcon />
    </Button>
  )
}

export function SidebarHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn('flex min-h-14 items-center gap-2 p-2', className)}
      {...props}
    />
  )
}

export function SidebarContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        'no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-2',
        className,
      )}
      {...props}
    />
  )
}

export function SidebarFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn('grid gap-0.5 border-sidebar-border border-t p-2', className)}
      {...props}
    />
  )
}

export function SidebarGroup({
  label,
  children,
  className,
  ...props
}: ComponentProps<'div'> & { label?: string }) {
  const { collapsed } = useSidebar()
  const id = useId()
  return (
    <div data-slot="sidebar-group" className={cn('grid gap-0.5', className)} {...props}>
      {label && (
        <div
          id={id}
          className={cn(
            'truncate px-2.5 py-1 font-medium text-muted-foreground text-xs',
            collapsed && 'sr-only',
          )}
        >
          {label}
        </div>
      )}
      <ul aria-labelledby={label ? id : undefined} className="grid gap-0.5">
        {children}
      </ul>
    </div>
  )
}

export interface SidebarItemProps extends useRender.ComponentProps<'a'> {
  icon: ReactNode
  /** Something waiting, such as unread messages. */
  count?: number
  active?: boolean
}

/** A link in a SidebarGroup. Pass `render={<RouterLink to="/x" />}` or `render={<button type="button" />}`. */
export function SidebarItem({
  icon,
  count,
  active,
  children,
  className,
  render,
  onClick,
  ...props
}: SidebarItemProps) {
  const { collapsed, setOpenOnPhone } = useSidebar()
  const link = useRender({
    render: render ?? <AppLink />,
    props: {
      ...props,
      'data-slot': 'sidebar-item',
      'aria-current': active ? ('page' as const) : undefined,
      onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event)
        setOpenOnPhone(false)
      },
      className: cn(
        'relative flex h-control-md w-full cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 text-left text-sm -outline-offset-2 transition-colors duration-quick pointer-coarse:h-11',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        active && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
        collapsed && 'justify-center px-0',
        className,
      ),
      children: (
        <>
          <span
            aria-hidden
            className={cn('grid shrink-0 place-items-center [&_svg]:size-4', active && 'text-brand-text')}
          >
            {icon}
          </span>
          <span className={collapsed ? 'sr-only' : 'min-w-0 flex-1 truncate'}>{children}</span>
          {count !== undefined && count > 0 && (
            <span
              className={
                collapsed
                  ? 'absolute top-1.5 right-2 size-1.5 rounded-full bg-active'
                  : 'text-muted-foreground text-xs tabular-nums'
              }
            >
              <span className={collapsed ? 'sr-only' : undefined}>{count > 99 ? '99+' : count}</span>
            </span>
          )}
        </>
      ),
    },
  })
  return (
    <li>
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger render={link} />
          <TooltipContent side="right">{children}</TooltipContent>
        </Tooltip>
      ) : (
        link
      )}
    </li>
  )
}
