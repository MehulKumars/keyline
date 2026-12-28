import { PageHeader } from '@/components/blocks/page-header'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Link } from '@/components/ui/link'
import { toast } from '@/components/ui/toast'
import { day, State } from '../app/loan-state'
import { type Loan, site, states } from '../content'

export function Loans({ loans, takeBack }: { loans: Loan[] | null; takeBack: (id: string) => void }) {
  return (
    <div className="grid gap-6 p-4 md:p-6">
      <title>{`Loans | ${site.name}`}</title>
      <PageHeader title="Loans" />
      <DataTable
        label="Loans"
        rows={loans ?? []}
        loading={!loans}
        getRowId={(l) => l.id}
        columns={[
          {
            id: 'item',
            header: 'Item',
            value: (l) => l.item,
            cell: (l) => (
              <Link
                href={`/loans/${l.id}`}
                variant="quiet"
                className="block truncate font-medium text-foreground"
              >
                {l.item}
              </Link>
            ),
          },
          { id: 'person', header: 'Person', value: (l) => l.person },
          {
            id: 'state',
            header: 'State',
            value: (l) => states[l.state].word,
            cell: (l) => <State is={l.state} />,
          },
          { id: 'due', header: 'Due', value: (l) => l.due, cell: (l) => day(l.due) },
          { id: 'room', header: 'Place', value: (l) => l.room },
        ]}
        bulkActions={(selected, clear) => (
          <Button
            size="sm"
            onClick={() => {
              for (const l of selected) takeBack(l.id)
              toast.success(selected.length === 1 ? '1 thing is back' : `${selected.length} things are back`)
              clear()
            }}
          >
            Take back
          </Button>
        )}
      />
    </div>
  )
}
