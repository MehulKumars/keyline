import { ChartBarIcon, GearIcon, ReceiptIcon, TrayIcon, UsersIcon } from '@phosphor-icons/react'
import { useState } from 'react'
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
