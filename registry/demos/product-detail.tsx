import { ProductDetail } from '@/components/blocks/product-detail'
import { CoatHook, CoatHookSide, CoatOnHook, Twine } from '@/components/pages/shop-pictures'
import { Link } from '@/components/ui/link'

const wait = () => new Promise((done) => setTimeout(done, 500))

/** Bare steel is sold out, but it can still be looked at. */
export function CoatHookForSale() {
  return (
    <ProductDetail
      headingLevel="h2"
      name="Long coat hook"
      line="Two arms, so the scarf does not end up under the coat. Cast iron, and it holds a wet winter coat."
      price={480}
      priceNote="with two screws and wall plugs"
      delivery="Order by 2 pm and it leaves today. Delivery is ₹60."
      pictures={[
        { id: 'front', label: 'In black, from the front', media: <CoatHook /> },
        { id: 'coat', label: 'With a raincoat on it', media: <CoatOnHook /> },
        { id: 'side', label: 'From the side, with its height', media: <CoatHookSide /> },
        { id: 'steel', label: 'In bare steel', media: <CoatHook finish="steel" /> },
      ]}
      options={[
        {
          id: 'finish',
          label: 'Finish',
          values: [
            { value: 'black', label: 'Black', picture: 'front' },
            { value: 'steel', label: 'Bare steel', picture: 'steel', soldOut: 'Back on 12 January' },
          ],
        },
        {
          id: 'height',
          label: 'Height',
          values: [
            { value: '140', label: '140 mm' },
            { value: '190', label: '190 mm', extra: 120 },
          ],
        },
      ]}
      onAdd={wait}
      basketAction={<Link href="#basket">Open basket</Link>}
    />
  )
}

/** One picture and nothing to choose. */
export function NothingToChoose() {
  return (
    <ProductDetail
      headingLevel="h2"
      name="Cotton twine"
      line="100 metres on a ball. Does not stretch when it is wet and does not melt near the stove."
      price={180}
      delivery="Leaves tomorrow morning."
      pictures={[{ id: 'ball', label: 'The ball', media: <Twine /> }]}
      onAdd={wait}
    />
  )
}
