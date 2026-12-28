import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { type Column, DataTable } from '@/components/ui/data-table'

interface Invoice {
  id: string
  customer: string
  status: 'Paid' | 'Due' | 'Overdue'
  issued: string
  amount: number
}

const names = [
  'Harbour Bakery',
  'Nimbus Dental',
  'Orchard & Sons Timber',
  'Saltwater Yoga',
  'Kestrel Robotics',
  'Meridian Public Library',
  'Juniper Bikes',
]
const invoices: Invoice[] = Array.from({ length: 23 }, (_, i) => ({
  id: `INV-${1042 + i}`,
  customer: names[i % names.length] as string,
  status: (['Paid', 'Paid', 'Due', 'Overdue'] as const)[i % 4] as Invoice['status'],
  issued: `2026-${String(12 - (i % 9)).padStart(2, '0')}-${String(27 - i).padStart(2, '0')}`,
  amount: 4200 + ((i * 7919) % 91000),
}))

const tone = { Paid: 'success', Due: 'neutral', Overdue: 'destructive' } as const
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

const columns: Column<Invoice>[] = [
  { id: 'customer', header: 'Customer', value: (r) => r.customer },
  { id: 'id', header: 'Invoice', value: (r) => r.id },
  {
    id: 'status',
    header: 'Status',
    value: (r) => r.status,
    cell: (r) => <Badge variant={tone[r.status]}>{r.status}</Badge>,
  },
  { id: 'issued', header: 'Issued', value: (r) => r.issued },
  {
    id: 'amount',
    header: 'Amount',
    value: (r) => r.amount,
    cell: (r) => money.format(r.amount),
    numeric: true,
  },
]

export function Invoices() {
  return (
    <DataTable
      label="Invoices"
      columns={columns}
      rows={invoices}
      getRowId={(r) => r.id}
      pageSize={6}
      bulkActions={(selected, clear) => (
        <Button size="sm" onClick={clear}>
          Send {selected.length === 1 ? 'reminder' : 'reminders'}
        </Button>
      )}
    />
  )
}

export function Loading() {
  return <DataTable label="Invoices" columns={columns} rows={[]} getRowId={(r) => r.id} loading />
}

export function NoRows() {
  return <DataTable label="Invoices" columns={columns} rows={[]} getRowId={(r) => r.id} />
}
