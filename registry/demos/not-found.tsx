import { NotFoundArt } from '@/components/illustrations/not-found'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function PageMissing() {
  return (
    <Empty>
      <NotFoundArt className="mb-3" />
      <EmptyTitle as="h1">This page does not exist</EmptyTitle>
      <EmptyDescription>
        The trail may have a new name. Search for it, or start again from the map.
      </EmptyDescription>
      <EmptyActions>
        <Button>Open the map</Button>
        <Button variant="ghost">Search trails</Button>
      </EmptyActions>
    </Empty>
  )
}
