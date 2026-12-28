import { Pricing } from '@/components/blocks/pricing'
import { buttonVariants } from '@/components/ui/button'

export function ThreePlans() {
  return (
    <Pricing
      title="Pay by the room"
      intro="Every plan has the full booking page. The larger ones are for more rooms, not for more buttons."
      currency="GBP"
      yearlyNote="two months free"
      plans={[
        {
          name: 'One room',
          suits: 'A garage, a church hall, a first try',
          monthly: 0,
          action: (
            <a href="#one" className={buttonVariants({ variant: 'outline' })}>
              Add your room
            </a>
          ),
        },
        {
          name: 'Studio',
          suits: 'Up to eight rooms under one roof',
          monthly: 18,
          yearly: 180,
          action: (
            <a href="#studio" className={buttonVariants()}>
              Try it for 30 days
            </a>
          ),
        },
        {
          name: 'Several sites',
          suits: 'More than one address, with staff at each',
          monthly: 49,
          yearly: 490,
          action: (
            <a href="#sites" className={buttonVariants({ variant: 'outline' })}>
              Try it for 30 days
            </a>
          ),
        },
      ]}
      rows={[
        { label: 'Rooms', values: ['1', '8', 'Any number'] },
        { label: 'Bookings', values: ['30 a month', 'No limit', 'No limit'] },
        { label: 'Your own web address', values: [false, true, true] },
        { label: 'Door codes by text', values: [false, '200 a month', '1,000 a month'] },
        { label: 'Staff accounts', values: ['1', '3', '20'] },
        { label: 'Export to accounts', values: ['CSV', 'CSV, Xero', 'CSV, Xero'] },
      ]}
      notIncluded={[
        'Card fees: your bank or Stripe takes about 1.5% of each payment.',
        'Door locks. It works with most keypads that accept a code over Wi-Fi.',
      ]}
    />
  )
}

export function OnePlan() {
  return (
    <Pricing
      title="One price for all your jobs"
      plans={[
        {
          name: 'Lastrun',
          suits: 'Free for 30 days without a card. Then it stops by itself if you do nothing.',
          monthly: 6,
          yearly: 60,
          action: (
            <a href="#start" className={buttonVariants({ size: 'lg' })}>
              Watch your first job
            </a>
          ),
        },
      ]}
      rows={[
        { label: 'Jobs you can watch', values: ['Any number'] },
        { label: 'Shortest interval', values: ['One minute'] },
        { label: 'History', values: ['One year'] },
        { label: 'People on the team', values: ['Any number'] },
        { label: 'Email, Slack and webhooks', values: [true] },
      ]}
      notIncluded={['Phone calls at night. Use a webhook to the pager you already have.', 'Log storage']}
    />
  )
}
