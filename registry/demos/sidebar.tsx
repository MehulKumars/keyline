import {
  BookOpenIcon,
  ChartBarIcon,
  GearIcon,
  MapTrifoldIcon,
  PlusIcon,
  ReceiptIcon,
  StarIcon,
  TrayIcon,
  UsersIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarSub,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'

const pages = [
  { name: 'Inbox', icon: <TrayIcon />, count: 4 },
  { name: 'Invoices', icon: <ReceiptIcon /> },
  { name: 'Clients', icon: <UsersIcon /> },
  { name: 'Reports', icon: <ChartBarIcon /> },
]

function StudioName() {
  const { collapsed } = useSidebar()
  return collapsed ? null : (
    <span className="min-w-0 flex-1 truncate px-1.5 font-semibold text-sm">Kiln Lane Studio</span>
  )
}

export function AppShell() {
  const [page, setPage] = useState('Invoices')
  return (
    <SidebarProvider className="panel min-h-0 overflow-hidden" storageKey="demo-sidebar">
      <Sidebar className="md:h-[28rem]">
        <SidebarHeader>
          <StudioName />
          <SidebarTrigger className="mx-auto max-md:hidden" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Work">
            {pages.map(({ name, icon, count }) => (
              <SidebarItem
                key={name}
                icon={icon}
                count={count}
                active={page === name}
                href={`#${name.toLowerCase()}`}
                onClick={() => setPage(name)}
              >
                {name}
              </SidebarItem>
            ))}
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <ul>
            <SidebarItem icon={<GearIcon />} href="#settings">
              Settings
            </SidebarItem>
          </ul>
        </SidebarFooter>
      </Sidebar>
      <div className="flex-1 p-4">
        <SidebarTrigger className="md:hidden" />
        <h2 className="font-semibold text-lg">{page}</h2>
        <p className="text-muted-foreground text-sm">Ctrl B hides the sidebar.</p>
      </div>
    </SidebarProvider>
  )
}

/** Groups that fold, rows with their own pages, and buttons that come when a row is pointed at. */
export function WithTeams() {
  const [page, setPage] = useState('Walks, maps')
  const row = (team: string, name: string, icon: React.ReactNode, count?: number) => (
    <SidebarItem
      icon={icon}
      count={count}
      active={page === `${team}, ${name}`}
      href={`#${name.toLowerCase()}`}
      onClick={() => setPage(`${team}, ${name}`)}
    >
      {name[0]?.toUpperCase() + name.slice(1)}
    </SidebarItem>
  )
  return (
    <SidebarProvider className="panel min-h-0 overflow-hidden" storageKey="demo-sidebar-teams">
      <Sidebar className="md:h-[30rem]" label="Guide book">
        <SidebarHeader>
          <span className="flex-1 truncate px-2.5 font-semibold text-sm">Uplands Guide, 9th edition</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Kept at hand" collapsible>
            {row('Kept', 'Bridge at Farndale', <StarIcon />)}
          </SidebarGroup>
          <SidebarGroup
            label="Chapters"
            collapsible
            action={
              <Button variant="ghost" size="icon-sm" aria-label="New chapter">
                <PlusIcon />
              </Button>
            }
          >
            <SidebarSub label="Walks" icon={<MapTrifoldIcon />}>
              {row('Walks', 'maps', <MapTrifoldIcon />, 12)}
              {row('Walks', 'text', <BookOpenIcon />, 3)}
            </SidebarSub>
            <SidebarSub label="Places to sleep" icon={<UsersIcon />} defaultOpen={false}>
              {row('Sleep', 'text', <BookOpenIcon />, 8)}
            </SidebarSub>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <main className="flex min-w-0 flex-1 flex-col p-4">
        <SidebarTrigger className="md:hidden" />
        <h2 className="p-2 font-semibold">{page}</h2>
      </main>
    </SidebarProvider>
  )
}
