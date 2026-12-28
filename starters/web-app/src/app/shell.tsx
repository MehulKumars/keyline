import { GearIcon, HouseIcon, PackageIcon, SignOutIcon } from '@phosphor-icons/react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { AppShell } from '@/components/blocks/app-shell'
import { ThemeToggle } from '@/components/motion/theme-toggle'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type Loan, person, site, team } from '../content'
import { Mark } from './mark'

const pages = [
  { id: '/', label: 'Today', icon: <HouseIcon />, href: '/' },
  { id: '/loans', label: 'Loans', icon: <PackageIcon />, href: '/loans' },
]
const footer = [{ id: '/settings', label: 'Settings', icon: <GearIcon />, href: '/settings' }]

/** Sidebar, top bar and search around every page. */
export function Shell({ loans, onLeave }: { loans: Loan[] | null; onLeave: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const late = loans?.filter((l) => l.state === 'late').length
  const page = [...footer, ...pages.toReversed()].find(
    (p) => pathname === p.href || pathname.startsWith(`${p.id}/`),
  )
  const loan = loans?.find((l) => pathname === `/loans/${l.id}`)
  return (
    <AppShell
      name={site.name}
      mark={<Mark className="size-4 text-brand-text" />}
      nav={[{ items: pages.map((p) => (p.id === '/loans' ? { ...p, count: late || undefined } : p)) }]}
      footerNav={footer}
      current={page?.id ?? ''}
      onNavigate={(id) => navigate(id)}
      crumbs={[
        { label: team, href: '/' },
        ...(page && page.id !== '/' ? [{ label: page.label, href: page.href }] : []),
        ...(loan ? [{ label: loan.id, href: `/loans/${loan.id}` }] : []),
      ]}
      commands={[
        {
          label: 'Loans',
          items: (loans ?? []).map((l) => ({
            value: l.id,
            label: l.item,
            icon: <PackageIcon />,
            keywords: [l.id, l.person],
            onSelect: () => navigate(`/loans/${l.id}`),
          })),
        },
      ]}
      actions={
        <>
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon" aria-label={`Account of ${person.name}`} />}
            >
              <Avatar name={person.name} size="sm" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onLeave}>
                <SignOutIcon /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    >
      <Outlet />
    </AppShell>
  )
}
