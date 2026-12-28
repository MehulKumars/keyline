import { EmptyFolderArt } from '@/components/illustrations/empty-folder'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function NewFolder() {
  return (
    <Empty>
      <EmptyFolderArt className="mb-3" />
      <EmptyTitle>No scans in “Receipts 2026”</EmptyTitle>
      <EmptyDescription>
        Drop files here, or send them to the folder’s own email address from your phone.
      </EmptyDescription>
      <EmptyActions>
        <Button>Upload files</Button>
        <Button variant="ghost">Copy the address</Button>
      </EmptyActions>
    </Empty>
  )
}
