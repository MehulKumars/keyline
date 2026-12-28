import { SomethingBrokeArt } from '@/components/illustrations/something-broke'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function ExportFailed() {
  return (
    <Empty>
      <SomethingBrokeArt className="mb-3" />
      <EmptyTitle>The export stopped halfway</EmptyTitle>
      <EmptyDescription>
        412 of 960 photos are in the folder. The rest did not fit on the drive, which has 2 MB left.
      </EmptyDescription>
      <EmptyActions>
        <Button>Continue on another drive</Button>
        <Button variant="ghost">Delete the copies</Button>
      </EmptyActions>
    </Empty>
  )
}
