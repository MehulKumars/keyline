import { ReadingFileArt } from '@/components/illustrations/reading-file'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function ReadingStatement() {
  return (
    <Empty>
      <ReadingFileArt className="mb-3" />
      <EmptyTitle>Reading “Statement May.pdf”</EmptyTitle>
      <EmptyDescription>
        Page 6 of 18. You can close this, the entries will be in your ledger when it is through.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Stop reading</Button>
      </EmptyActions>
    </Empty>
  )
}
