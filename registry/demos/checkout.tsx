import { Checkout } from '@/components/blocks/checkout'
import { CoatHook, Twine } from '@/components/pages/shop-pictures'

/** The order fails here on purpose, to show where the reason goes. */
export function HookOrder() {
  return (
    <Checkout
      lines={[
        {
          id: 'hook',
          name: 'Long coat hook',
          detail: 'Raw iron, 140 mm',
          price: 480,
          quantity: 2,
          media: <CoatHook />,
        },
        { id: 'twine', name: 'Cotton twine', detail: '100 m', price: 180, quantity: 1, media: <Twine /> },
      ]}
      deliveries={[
        { value: 'post', label: 'By post', when: 'Arrives Wednesday 30 December', price: 60 },
        { value: 'today', label: 'By bike, today', when: 'Between 6 and 8 pm, inside the city', price: 140 },
        {
          value: 'collect',
          label: 'Collect it',
          when: 'Ready in an hour, open until 7 pm',
          price: 0,
          noAddress: true,
        },
      ]}
      payment={
        <p className="rounded-lg border border-border-strong border-dashed p-5 text-muted-foreground text-sm">
          The card and UPI fields of your payment provider load here. They come from the provider, so card
          numbers never pass through this page.
        </p>
      }
      onOrder={async () => {
        await new Promise((done) => setTimeout(done, 600))
        throw new Error(
          'The bank did not answer, and nothing was charged. Press Pay again, or use another card.',
        )
      }}
      note="You are charged when the parcel leaves. Returns are free for 30 days."
    />
  )
}
