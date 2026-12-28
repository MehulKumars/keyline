import {
  BicycleIcon,
  CalendarBlankIcon,
  GearIcon,
  PackageIcon,
  QuestionIcon,
  UsersIcon,
  WrenchIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { AppShell } from '@/components/blocks/app-shell'
import { PageHeader } from '@/components/blocks/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const pages = [
  { id: 'jobs', label: 'Jobs', icon: <WrenchIcon />, href: '#jobs', count: 7 },
  { id: 'diary', label: 'Diary', icon: <CalendarBlankIcon />, href: '#diary' },
  { id: 'parts', label: 'Parts', icon: <PackageIcon />, href: '#parts', count: 2 },
  { id: 'customers', label: 'Customers', icon: <UsersIcon />, href: '#customers' },
]
const footer = [
  { id: 'help', label: 'Help', icon: <QuestionIcon />, href: '#help' },
  { id: 'settings', label: 'Settings', icon: <GearIcon />, href: '#settings' },
]
const stand = [
  ['Rear wheel rebuild', 'Dawes Galaxy', 'Today, 16:00'],
  ['Full service', 'Brompton C Line', 'Today, 17:30'],
  ['Hydraulic brake bleed', 'Orbea Vibe', 'Tomorrow'],
  ['New bottom bracket', 'Genesis Croix de Fer', 'Tomorrow'],
  ['Puncture and gear tune', 'Ridgeback Tensor', 'Thursday'],
  ['Headset, crown race seated', 'Surly Straggler', 'Thursday'],
  ['Battery contact cleaned', 'Tern GSD', 'Friday'],
  ['Child seat fitted', 'Pashley Britannia', 'Friday'],
]

/** A bike workshop. Ctrl K opens the search, Ctrl B folds the sidebar. */
export function BikeWorkshop() {
  const [page, setPage] = useState('jobs')
  const open = [...pages, ...footer].find((p) => p.id === page) ?? pages[0]
  return (
    <AppShell
      className="h-[42rem] max-h-dvh"
      name="Harbour Cycles"
      mark={<BicycleIcon weight="bold" className="size-5 text-brand-text" />}
      nav={[{ items: pages }]}
      footerNav={footer}
      current={page}
      onNavigate={setPage}
      crumbs={[
        { label: 'Workshop', href: '#workshop' },
        { label: open?.label, href: `#${page}` },
      ]}
      commands={[
        {
          label: 'Do',
          items: [
            {
              value: 'new-job',
              label: 'Take in a bike',
              icon: <WrenchIcon />,
              keywords: ['new', 'job', 'repair'],
            },
            { value: 'order', label: 'Order a part', icon: <PackageIcon />, keywords: ['buy', 'stock'] },
          ],
        },
      ]}
      actions={<Avatar name="Ines Barros" size="sm" />}
    >
      <div className="p-4 md:p-6">
        <PageHeader
          title={open?.label}
          meta={page === 'jobs' ? '8 bikes on the stand, 2 due today' : 'Nothing here in this demo.'}
          primary={{ label: 'Take in a bike' }}
          actions={[{ label: 'Print tickets' }, { label: 'Export' }]}
        />
        {page === 'jobs' && (
          <Table aria-label="Jobs" containerClassName="mt-5 border-t">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-0">Work</TableHead>
                <TableHead className="max-sm:hidden">Bike</TableHead>
                <TableHead className="pr-0">Due</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stand.map(([work, bike, due]) => (
                <TableRow key={work}>
                  <TableCell className="pl-0 font-medium">{work}</TableCell>
                  <TableCell className="text-muted-foreground max-sm:hidden">{bike}</TableCell>
                  <TableCell className="whitespace-nowrap pr-0">{due}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </AppShell>
  )
}
