'use client'

import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type ReactNode, useSyncExternalStore } from 'react'
import { Breadcrumb, type Crumb } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { CommandDialog, type CommandSection } from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { useLinks } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface AppNavItem {
  id: string
  label: string
  icon: ReactNode
  href: string
  /** Things waiting there. */
  count?: number
}

export interface AppShellProps {
  /** Name of the product or workspace. */
  name: ReactNode
  /** Small square mark. Stays when the sidebar is narrow. */
  mark?: ReactNode
  nav: { label?: string; items: AppNavItem[] }[]
  /** Quiet links at the bottom: settings, help, the person. */
  footerNav?: AppNavItem[]
  /** Id of the page that is open. */
  current: string
  /** Called on click. Without it the links work as links, through the router when there is a LinkProvider. */
  onNavigate?: (id: string) => void
  crumbs: Crumb[]
  /** What the search finds. Ctrl K opens it. The pages in `nav` are added by themselves. */
  commands?: CommandSection[]
  /** Right end of the top bar: notifications, the account menu. */
  actions?: ReactNode
  /**
   * `page`: the content is one long page and scrolls under the top bar.
   * `panes`: the content fills the height and its parts scroll by themselves, as in an inbox.
   */
  scroll?: 'page' | 'panes'
  defaultCollapsed?: boolean
  children: ReactNode
  className?: string
}

const never = () => () => {}
/** Shows the key that is on the person's own keyboard. */
function useShortcut(key: string) {
  return useSyncExternalStore(
    never,
    () => (/Mac|iP(hone|ad)/.test(navigator.platform) ? `⌘${key}` : `Ctrl ${key}`),
    () => `Ctrl ${key}`,
  )
}

function Brand({ name, mark }: Pick<AppShellProps, 'name' | 'mark'>) {
  const { collapsed, isPhone } = useSidebar()
  return (
    <>
      {!collapsed && (
        <span className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5 font-semibold text-sm">
          {mark}
          <span className="truncate">{name}</span>
        </span>
      )}
      {!isPhone && <SidebarTrigger className={cn('text-muted-foreground', collapsed && 'mx-auto')} />}
    </>
  )
}

/** The frame of a tool: navigation, top bar with search, and one content area that scrolls. */
export function AppShell({
  name,
  mark,
  nav,
  footerNav,
  current,
  onNavigate,
  crumbs,
  commands = [],
  actions,
  scroll = 'page',
  defaultCollapsed,
  children,
  className,
}: AppShellProps) {
  const shortcut = useShortcut('K')
  const { navigate } = useLinks()
  const open = (item: AppNavItem) => (onNavigate ? onNavigate(item.id) : navigate(item.href))
  const link = (item: AppNavItem) => (
    <SidebarItem
      key={item.id}
      icon={item.icon}
      count={item.count}
      active={item.id === current}
      href={item.href}
      onClick={(event) => {
        // Ctrl and middle click still open a new tab.
        if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        onNavigate(item.id)
      }}
    >
      {item.label}
    </SidebarItem>
  )

  return (
    <SidebarProvider
      data-slot="app-shell"
      defaultCollapsed={defaultCollapsed}
      className={cn('h-dvh min-h-0 overflow-hidden bg-background', className)}
    >
      <Sidebar className="md:h-full">
        <SidebarHeader>
          <Brand name={name} mark={mark} />
        </SidebarHeader>
        <SidebarContent>
          {nav.map((group, i) => (
            <SidebarGroup key={group.label ?? i} label={group.label}>
              {group.items.map(link)}
            </SidebarGroup>
          ))}
        </SidebarContent>
        {footerNav && (
          <SidebarFooter>
            <ul className="grid gap-0.5">{footerNav.map(link)}</ul>
          </SidebarFooter>
        )}
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:px-6">
          <SidebarTrigger className="md:hidden" aria-label="Open navigation" />
          <Breadcrumb items={crumbs} className="hidden min-w-0 md:block" />
          <span className="min-w-0 flex-1 truncate font-medium text-sm md:hidden">
            {crumbs.at(-1)?.label}
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <CommandDialog
              title="Search"
              placeholder="Search or jump to"
              groups={[
                ...commands,
                {
                  label: 'Go to',
                  items: [...nav.flatMap((g) => g.items), ...(footerNav ?? [])].map((item) => ({
                    value: `go-${item.id}`,
                    label: item.label,
                    icon: item.icon,
                    onSelect: () => open(item),
                  })),
                },
              ]}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Search"
                  className="font-normal text-muted-foreground max-md:border-transparent max-md:bg-transparent max-md:px-2 md:w-56 md:justify-start lg:w-72"
                >
                  <MagnifyingGlassIcon />
                  <span className="hidden md:inline">Search</span>
                  <Kbd className="ml-auto hidden md:inline-flex">{shortcut}</Kbd>
                </Button>
              }
            />
            {actions}
          </div>
        </header>
        <main
          className={cn(
            'relative min-h-0 flex-1',
            scroll === 'page' ? 'overflow-y-auto overscroll-contain' : 'flex flex-col overflow-hidden',
          )}
        >
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}
