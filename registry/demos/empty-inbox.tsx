import { EmptyInboxArt } from '@/components/illustrations/empty-inbox'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function QuietMorning() {
  return (
    <Empty>
      <EmptyInboxArt className="mb-3" />
      <EmptyTitle>Nothing to answer</EmptyTitle>
      <EmptyDescription>
        New messages from guests show up here. The last one was answered on Friday at 16:20.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">See answered messages</Button>
      </EmptyActions>
    </Empty>
  )
}

/** The same drawing from 96 to 320 pixels. Below 96 use an icon. */
export function Sizes() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <EmptyInboxArt className="w-24" />
      <EmptyInboxArt title="An empty tray with a bird on it" />
      <EmptyInboxArt className="w-80" />
    </div>
  )
}
