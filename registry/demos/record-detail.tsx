import { PackageIcon, PrinterIcon } from '@phosphor-icons/react'
import { ActivityFeed } from '@/components/blocks/activity-feed'
import { PageHeader } from '@/components/blocks/page-header'
import { RecordDetail } from '@/components/blocks/record-detail'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const lines = [
  ['Take off the tyre, check the hub', '1', '£15.00'],
  ['Double butted spokes, 292 mm', '36', '£32.40'],
  ['Lace, tension and true', '1', '£45.00'],
]

export function RepairJob() {
  return (
    <RecordDetail
      header={
        <PageHeader
          title="Rear wheel rebuild"
          badge={<Badge variant="warning">Waiting for a part</Badge>}
          primary={{ label: 'Mark as ready' }}
          actions={[
            { label: 'Print ticket', icon: <PrinterIcon /> },
            { label: 'Delete job', destructive: true },
          ]}
        />
      }
      facts={[
        {
          items: [
            { label: 'Bike', value: 'Dawes Galaxy, 1994, green' },
            { label: 'Promised', value: 'Friday, 12:00' },
            { label: 'Mechanic', value: 'Tomasz Wrona' },
            { label: 'Hook', value: '14, by the window' },
          ],
        },
        {
          title: 'Owner',
          items: [
            { label: 'Name', value: 'Maren Holt' },
            { label: 'Phone', value: '+44 7700 900 142' },
            { label: 'Prefers', value: 'A text, after 15:00' },
          ],
        },
      ]}
      activity={
        <ActivityFeed
          you="Ines Barros"
          onComment={async () => {}}
          events={[
            { id: '1', day: 'Monday', who: 'Tomasz Wrona', what: 'took the bike in', time: '09:12' },
            {
              id: '2',
              day: 'Monday',
              who: 'Tomasz Wrona',
              what: 'wrote',
              time: '09:20',
              comment: 'Three broken spokes on the drive side. The rim is still true enough to keep.',
            },
            {
              id: '3',
              day: 'Yesterday',
              icon: <PackageIcon />,
              what: 'The spokes were moved to Thursday by the supplier',
              time: '07:45',
            },
          ]}
        />
      }
    >
      <p className="max-w-[60ch] text-base">
        The wheel clicks under load and three spokes are gone. Rebuild on the same hub and rim. The owner
        tours in March and wants it stronger than before, not lighter.
      </p>
      <Table aria-label="Work and parts" containerClassName="mt-6">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-0">Work and parts</TableHead>
            <TableHead numeric>Quantity</TableHead>
            <TableHead numeric className="pr-0">
              Price
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map(([what, count, price]) => (
            <TableRow key={what}>
              <TableCell className="pl-0">{what}</TableCell>
              <TableCell numeric>{count}</TableCell>
              <TableCell numeric className="pr-0">
                {price}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell className="pl-0">Total</TableCell>
            <TableCell />
            <TableCell numeric className="pr-0">
              £92.40
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </RecordDetail>
  )
}
