import { LockedArt } from '@/components/illustrations/locked'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function PrivateBoard() {
  return (
    <Empty>
      <LockedArt className="mb-3" />
      <EmptyTitle>This board is private</EmptyTitle>
      <EmptyDescription>
        Ines Carvalho owns it. Ask her for access and you will get an email when she has answered.
      </EmptyDescription>
      <EmptyActions>
        <Button>Ask for access</Button>
        <Button variant="ghost">Back to my boards</Button>
      </EmptyActions>
    </Empty>
  )
}
