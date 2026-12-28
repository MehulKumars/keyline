import { useParams } from 'react-router'
import { ActivityFeed } from '@/components/blocks/activity-feed'
import { PageHeader } from '@/components/blocks/page-header'
import { RecordDetail } from '@/components/blocks/record-detail'
import { Link } from '@/components/ui/link'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/toast'
import { day, State } from '../app/loan-state'
import { type Loan, person, site } from '../content'
import { Missing } from './missing'

export function LoanPage({ loans, takeBack }: { loans: Loan[] | null; takeBack: (id: string) => void }) {
  const { id } = useParams()
  const loan = loans?.find((l) => l.id === id)
  if (!loans)
    return (
      <div className="grid gap-6 p-4 md:p-6" aria-busy="true">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
      </div>
    )
  if (!loan) return <Missing />
  return (
    <div className="p-4 md:p-6">
      <title>{`${loan.item} | ${site.name}`}</title>
      <RecordDetail
        header={
          <PageHeader
            title={loan.item}
            badge={<State is={loan.state} />}
            primary={
              loan.state === 'back'
                ? undefined
                : {
                    label: 'Take back',
                    onClick: () => {
                      takeBack(loan.id)
                      toast.success(`Back: ${loan.item}`)
                    },
                  }
            }
          />
        }
        facts={[
          {
            items: [
              { label: 'Due', value: day(loan.due) },
              { label: 'Since', value: day(loan.from) },
              { label: 'Place', value: loan.room },
              { label: 'Number', value: loan.id },
            ],
          },
          {
            title: 'Person',
            items: [
              { label: 'Name', value: loan.person },
              { label: 'Email', value: <Link href={`mailto:${loan.email}`}>{loan.email}</Link> },
            ],
          },
        ]}
        activity={<ActivityFeed you={person.name} events={loan.events} />}
      >
        <p className="max-w-[60ch] text-base">{loan.note}</p>
      </RecordDetail>
    </div>
  )
}
