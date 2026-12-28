import { TrashEmptiedArt } from '@/components/illustrations/trash-emptied'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function BinEmptied() {
  return (
    <Empty>
      <TrashEmptiedArt className="mb-3" />
      <EmptyTitle>The trash is empty</EmptyTitle>
      <EmptyDescription>
        48 photos are gone for good, and 2.1 GB are free again. What you delete from now on stays here for 30
        days.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Back to my photos</Button>
      </EmptyActions>
    </Empty>
  )
}
