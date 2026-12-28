import { OfflineArt } from '@/components/illustrations/offline'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function NoConnection() {
  return (
    <Empty>
      <OfflineArt className="mb-3" />
      <EmptyTitle>You are offline</EmptyTitle>
      <EmptyDescription>
        You can keep writing. The 3 pages you changed are saved on this device and will be sent when you are
        back.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Try again</Button>
      </EmptyActions>
    </Empty>
  )
}
