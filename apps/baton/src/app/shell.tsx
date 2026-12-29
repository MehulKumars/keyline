import {
  ChartBarIcon,
  CubeIcon,
  GearIcon,
  HandIcon,
  InfoIcon,
  KeyboardIcon,
  MagnifyingGlassIcon,
  MapTrifoldIcon,
  MoonIcon,
  PencilSimpleLineIcon,
  PlusIcon,
  RepeatIcon,
  RowsIcon,
  StackIcon,
  SunIcon,
  TrayArrowDownIcon,
  TrayIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { ShortcutSheet } from '@/components/ui/shortcut-sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarSub,
  useSidebar,
} from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/toast'
import { useTheme } from '@/hooks/use-theme'
import { CYCLE_NOW, holder, isOpen, isWaiting, useData } from '../data/store'
import { Mark } from '../mark'
import { Tip } from './bits'
import { Commands, useAppKeys } from './commands'
import { CreateDialog } from './create'
import { PassDialog } from './pass-dialog'
import { Pickers } from './pickers'
import { setUi } from './ui'

export function Shell() {
  const [help, setHelp] = useState(false)
  useAppKeys()
  return (
    <SidebarProvider storageKey="baton-sidebar" className="h-dvh min-h-0">
      <Button
        className="absolute top-2 left-2 z-50 -translate-y-16 focus:translate-y-0"
        onClick={() => document.getElementById('main')?.focus()}
      >
        Skip to the work
      </Button>
      <Side onHelp={() => setHelp(true)} />
      <main id="main" tabIndex={-1} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">
        <Outlet />
      </main>
      <Pickers />
      <CreateDialog />
      <PassDialog />
      <Commands onShortcuts={() => setHelp(true)} />
      <ShortcutSheet open={help} onOpenChange={setHelp} />
      <Toaster />
    </SidebarProvider>
  )
}

function Top() {
  const { collapsed } = useSidebar()
  if (collapsed)
    return (
      <SidebarHeader className="flex-col px-0">
        <Mark className="size-6" />
        <Button variant="ghost" size="icon-sm" aria-label="New issue" onClick={() => setUi({ creating: {} })}>
          <PencilSimpleLineIcon />
        </Button>
      </SidebarHeader>
    )
  return (
    <SidebarHeader className="min-h-12 pr-2.5 pl-3.5">
      <Mark className="size-5" />
      <span className="min-w-0 flex-1 truncate font-semibold text-sm">Skerry</span>
      <Tip text="Search and commands" keys="Ctrl K">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Search and commands"
          className="text-muted-foreground"
          onClick={() => setUi({ commands: 'all' })}
        >
          <MagnifyingGlassIcon />
        </Button>
      </Tip>
      <Tip text="New issue" keys="C">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="New issue"
          onClick={() => setUi({ creating: {} })}
        >
          <PencilSimpleLineIcon />
        </Button>
      </Tip>
    </SidebarHeader>
  )
}

function Side({ onHelp }: { onHelp: () => void }) {
  const data = useData()
  const { pathname } = useLocation()
  const { dark, setMode } = useTheme()
  const all = Object.values(data.issues)
  const mine = all.filter((i) => holder(i) === data.me && isOpen(i) && i.status !== 'backlog').length
  const unread = data.notices.filter((n) => isWaiting(n) && !n.read).length
  const at = (path: string) => pathname === path || pathname.startsWith(`${path}/`)
  const link = (path: string, name: string, icon: React.ReactNode, count?: number, on = at(path)) => (
    <SidebarItem key={path} icon={icon} href={path} active={on} count={count} className="h-control-sm">
      {name}
    </SidebarItem>
  )
  return (
    <Sidebar>
      <Top />
      <SidebarContent className="pt-0">
        <SidebarGroup>
          {link('/inbox', 'Inbox', <TrayIcon />, unread)}
          {link('/mine', 'In my hands', <HandIcon />, mine)}
        </SidebarGroup>
        {data.kept.length > 0 && (
          <SidebarGroup label="Kept" collapsible>
            {data.kept.map((k) =>
              link(
                k.path,
                k.label,
                k.path.startsWith('/project') ? (
                  <CubeIcon />
                ) : k.path.startsWith('/view') ? (
                  <StackIcon />
                ) : (
                  <RowsIcon />
                ),
              ),
            )}
          </SidebarGroup>
        )}
        <SidebarGroup label="Everyone" collapsible>
          {link('/roadmap', 'Roadmap', <MapTrifoldIcon />)}
          {link(
            '/projects',
            'Projects',
            <CubeIcon />,
            undefined,
            at('/projects') || (at('/project') && !data.kept.some((k) => k.path === pathname)),
          )}
          {link('/views', 'Views', <StackIcon />, undefined, at('/views'))}
          {link('/insights', 'Insights', <ChartBarIcon />)}
        </SidebarGroup>
        <SidebarGroup label="Teams" collapsible>
          {data.teams.map((t) => {
            const fresh = all.filter((i) => i.team === t.id && i.status === 'triage').length
            return (
              <SidebarSub
                key={t.id}
                label={t.name}
                icon={
                  <span className="grid size-4 place-items-center rounded-xs border font-semibold text-[0.5625rem]">
                    {t.key.slice(0, 1)}
                  </span>
                }
                defaultOpen={t.members.includes(data.me)}
                action={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`New issue in ${t.name}`}
                    onClick={() => setUi({ creating: { team: t.id } })}
                  >
                    <PlusIcon />
                  </Button>
                }
              >
                {link(`/team/${t.id}/new`, 'New', <TrayArrowDownIcon />, fresh)}
                {link(
                  `/team/${t.id}/active`,
                  'Issues',
                  <RowsIcon />,
                  undefined,
                  ['active', 'all', 'backlog'].some((tab) => pathname === `/team/${t.id}/${tab}`),
                )}
                {link(`/team/${t.id}/cycle`, `Cycle ${CYCLE_NOW}`, <RepeatIcon />)}
              </SidebarSub>
            )
          })}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <ul className="grid gap-0.5">
          {link('/settings', 'Settings', <GearIcon />)}
          <SidebarItem
            icon={<KeyboardIcon />}
            className="h-control-sm"
            render={<button type="button" />}
            onClick={onHelp}
          >
            Shortcuts
          </SidebarItem>
          <SidebarItem
            icon={dark ? <SunIcon /> : <MoonIcon />}
            className="h-control-sm"
            render={<button type="button" />}
            onClick={() => setMode(dark ? 'light' : 'dark')}
          >
            {dark ? 'Light mode' : 'Dark mode'}
          </SidebarItem>
          <SidebarItem
            icon={<InfoIcon />}
            className="h-control-sm"
            // Another page of the site, so the router of the app must not take it.
            render={({ children, ...props }) => (
              <a {...props} href={import.meta.env.BASE_URL}>
                {children}
              </a>
            )}
          >
            About Baton
          </SidebarItem>
        </ul>
      </SidebarFooter>
    </Sidebar>
  )
}
