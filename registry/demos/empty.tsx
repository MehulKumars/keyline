import { ReceiptIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

export function NoInvoices() {
  return (
    <Empty>
      <EmptyMedia>
        <ReceiptIcon />
      </EmptyMedia>
      <EmptyTitle>No invoices yet</EmptyTitle>
      <EmptyDescription>
        Invoices you send show up here with what has been paid and what is due.
      </EmptyDescription>
      <EmptyActions>
        <Button>Create invoice</Button>
        <Button variant="ghost">Import from a file</Button>
      </EmptyActions>
    </Empty>
  )
}
