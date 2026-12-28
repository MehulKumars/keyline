import { UnderRepairArt } from '@/components/illustrations/under-repair'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function Maintenance() {
  return (
    <Empty>
      <UnderRepairArt className="mb-3" />
      <EmptyTitle as="h1">Back at 14:00</EmptyTitle>
      <EmptyDescription>
        We are moving the map tiles to a new server. Routes you saved for offline still work.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Open saved routes</Button>
      </EmptyActions>
    </Empty>
  )
}
