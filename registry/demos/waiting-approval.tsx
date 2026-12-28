import { WaitingApprovalArt } from '@/components/illustrations/waiting-approval'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function LeaveRequest() {
  return (
    <Empty>
      <WaitingApprovalArt className="mb-3" />
      <EmptyTitle>Your leave is with Tomasz</EmptyTitle>
      <EmptyDescription>
        He has 3 to 14 August in front of him and usually answers within two days. You can still change the
        dates.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Change the dates</Button>
        <Button variant="ghost">Withdraw</Button>
      </EmptyActions>
    </Empty>
  )
}
