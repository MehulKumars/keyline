import { AllDoneArt } from '@/components/illustrations/all-done'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function RoundFinished() {
  return (
    <Empty>
      <AllDoneArt className="mb-3" />
      <EmptyTitle>All 14 rooms are checked</EmptyTitle>
      <EmptyDescription>
        The report is with the front desk. Room 9 needs a new lamp, that is already on tomorrow’s list.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Open the report</Button>
      </EmptyActions>
    </Empty>
  )
}
