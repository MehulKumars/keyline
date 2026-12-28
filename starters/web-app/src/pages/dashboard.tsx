import { Overview } from '@/components/blocks/overview'
import { PageHeader } from '@/components/blocks/page-header'
import { BarChart } from '@/components/ui/bar-chart'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { AppLink } from '@/lib/app-link'
import { day } from '../app/loan-state'
import { dashboard, type Loan, site } from '../content'

export function Dashboard({ loans, takeBack }: { loans: Loan[] | null; takeBack: (id: string) => void }) {
  const all = loans ?? []
  const count = (state: Loan['state']) => all.filter((l) => l.state === state).length
  const { lead } = dashboard
  return (
    <div className="grid gap-8 p-4 md:p-6">
      <title>{`${dashboard.title} | ${site.name}`}</title>
      <PageHeader title={dashboard.title} />
      <Overview
        loading={!loans}
        attentionTitle={dashboard.attention}
        clear={dashboard.clear}
        attention={all
          .filter((l) => l.state === 'late' || l.state === 'ready')
          .map((l) => ({
            id: l.id,
            tone: l.state === 'late' ? ('destructive' as const) : ('warning' as const),
            title: l.state === 'late' ? `${l.person} is late` : `${l.person} can collect`,
            detail: l.state === 'late' ? `${l.item}, due ${day(l.due)}` : l.item,
            action:
              l.state === 'late' ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    takeBack(l.id)
                    toast.success(`Back: ${l.item}`)
                  }}
                >
                  Take back
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  nativeButton={false}
                  render={<AppLink href={`/loans/${l.id}`} />}
                >
                  Open
                </Button>
              ),
          }))}
        lead={{
          label: lead.label,
          value: lead.value,
          note: lead.note,
          chart: (
            <BarChart
              label="Loans per day"
              data={lead.chart}
              x="day"
              series={[{ key: 'loans', label: 'Loans' }]}
              height={180}
            />
          ),
        }}
        figures={[
          { label: 'Out now', value: count('out') + count('late') },
          { label: 'Late', value: count('late') },
          { label: 'To collect', value: count('ready') },
        ]}
      />
    </div>
  )
}
