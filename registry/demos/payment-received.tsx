import { PaymentReceivedArt } from '@/components/illustrations/payment-received'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function OrderPaid() {
  return (
    <Empty>
      <PaymentReceivedArt className="mb-3" />
      <EmptyTitle>Paid: €64.00</EmptyTitle>
      <EmptyDescription>
        Two tickets for Friday, row F, seats 11 and 12. The receipt is in your mail.
      </EmptyDescription>
      <EmptyActions>
        <Button>Show the tickets</Button>
        <Button variant="ghost">Print the receipt</Button>
      </EmptyActions>
    </Empty>
  )
}
