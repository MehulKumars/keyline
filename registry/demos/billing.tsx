import { Billing, type BillingProps } from '@/components/blocks/billing'

const shared: BillingProps = {
  plan: {
    name: 'Workshop',
    price: '£24 a month',
    includes: 'For one shop with up to 6 people. Texts to customers are counted, everything else is not.',
  },
  usage: [
    { label: 'People', value: 4, max: 6 },
    { label: 'Texts this month', value: 412, max: 500, warnText: 'After 500 each text costs 5p' },
  ],
  invoices: [
    { id: 'HC-0031', date: '14 December', amount: '£24.00', status: 'paid', href: '#0031' },
    { id: 'HC-0030', date: '14 November', amount: '£27.10', status: 'paid', href: '#0030' },
    { id: 'HC-0029', date: '14 October', amount: '£24.00', status: 'paid', href: '#0029' },
  ],
  onChangePlan: () => {},
  onChangePayment: () => {},
}

export function WorkshopPlan() {
  return (
    <Billing
      {...shared}
      className="max-w-4xl"
      next={
        <>
          The next £24 are taken on <span className="font-medium">14 January</span> from the Visa card ending
          in 4242.
        </>
      }
    />
  )
}

export function PaymentFailed() {
  return (
    <Billing
      {...shared}
      className="max-w-4xl"
      failed="The card ending in 4242 was declined. We try again on 17 January. After that texts to customers stop, but nothing is deleted."
      invoices={[
        { id: 'HC-0032', date: '14 January', amount: '£24.00', status: 'failed', href: '#0032' },
        ...shared.invoices,
      ]}
    />
  )
}
