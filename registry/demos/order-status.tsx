import { OrderStatus } from '@/components/blocks/order-status'
import { PictureNails } from '@/components/pages/shop-pictures'
import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'

const steps = [
  { title: 'Paid', time: 'Sunday, 21:12' },
  { title: 'Packed', time: 'Today, 11:40' },
  {
    title: 'With the courier',
    time: 'Today, 14:05',
    detail: 'It goes by train tonight, so nothing new will show here before tomorrow morning.',
  },
  { title: 'Out for delivery', time: 'Expected Wednesday morning' },
  { title: 'Delivered', time: 'Expected Wednesday before 13:00' },
]

export function OnItsWay() {
  return (
    <OrderStatus
      title="Your parcel arrives on Wednesday"
      now="It left the shop this afternoon. You do not have to do anything. It fits through a normal letterbox."
      steps={steps}
      current={2}
      action={
        <>
          <Button variant="outline">Follow the parcel</Button>
          <Button variant="ghost">Change the address</Button>
        </>
      }
      facts={[
        { label: 'Order', value: 'H-2041' },
        { label: 'Paid', value: '₹150, by UPI' },
      ]}
    >
      <ItemGroup>
        <Item className="px-0">
          <ItemMedia className="image-edge size-14 overflow-hidden rounded-md [&>svg]:size-full">
            <PictureNails />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Picture nails</ItemTitle>
            <ItemDescription>Ten, for up to 5 kg</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </OrderStatus>
  )
}

/** The person has to do something, so that comes first. */
export function NeedsAnAnswer() {
  return (
    <OrderStatus
      title="The courier could not find you"
      now="They rang at 11:20 and nobody opened. Pick another day before Friday, or it comes back to us."
      trouble
      steps={[
        { title: 'Paid', time: 'Sunday, 21:12' },
        { title: 'Sent', time: 'Monday, 14:05' },
        { title: 'Not delivered', time: 'Today, 11:20', detail: 'The parcel is safe at the depot.' },
        { title: 'Delivered' },
      ]}
      current={2}
      action={<Button>Choose another day</Button>}
      facts={[{ label: 'Order', value: 'H-2038' }]}
    />
  )
}
