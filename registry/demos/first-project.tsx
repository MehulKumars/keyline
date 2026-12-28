import { FirstProjectArt } from '@/components/illustrations/first-project'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function FirstPlan() {
  return (
    <Empty>
      <FirstProjectArt className="mb-3" />
      <EmptyTitle>Draw your first floor plan</EmptyTitle>
      <EmptyDescription>
        Start with the outer walls. You can type the lengths, or trace a photo of an old plan.
      </EmptyDescription>
      <EmptyActions>
        <Button>New floor plan</Button>
        <Button variant="ghost">Trace a photo</Button>
      </EmptyActions>
    </Empty>
  )
}
