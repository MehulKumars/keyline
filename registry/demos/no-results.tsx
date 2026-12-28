import { NoResultsArt } from '@/components/illustrations/no-results'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function NoTrains() {
  return (
    <Empty>
      <NoResultsArt className="mb-3" />
      <EmptyTitle>No night trains on this route</EmptyTitle>
      <EmptyDescription>
        There is nothing direct from Lisbon to Oslo. With one change in Paris there are three each day.
      </EmptyDescription>
      <EmptyActions>
        <Button>Show routes with one change</Button>
        <Button variant="ghost">Clear search</Button>
      </EmptyActions>
    </Empty>
  )
}
