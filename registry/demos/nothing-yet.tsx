import { NothingYetArt } from '@/components/illustrations/nothing-yet'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function FirstReadings() {
  return (
    <Empty>
      <NothingYetArt className="mb-3" />
      <EmptyTitle>No readings so far</EmptyTitle>
      <EmptyDescription>
        The sensor in the greenhouse is connected. The first temperature comes in at the full hour, then every
        ten minutes.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Check the sensor</Button>
      </EmptyActions>
    </Empty>
  )
}
