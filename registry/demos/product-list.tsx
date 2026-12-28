import { ProductList } from '@/components/blocks/product-list'
import { Bracket, PegRail, Pegs, SHooks, Twine } from '@/components/pages/shop-pictures'

const things = [
  { id: 'rail', name: 'Peg rail', line: 'Beech, 60 cm. The pegs unscrew.', price: 1250, media: <PegRail /> },
  { id: 'twine', name: 'Cotton twine', line: '100 m, does not melt', price: 180, media: <Twine /> },
  { id: 'pegs', name: 'Beech pegs', line: 'Twenty, steel spring', price: 220, media: <Pegs /> },
  { id: 'bracket', name: 'Shelf bracket', line: 'One. You need two', price: 390, media: <Bracket /> },
  { id: 's', name: 'S-hooks', price: 260, media: <SHooks />, note: 'Back on 12 January' },
]
const wall = ['rail', 'bracket']

/** The rail is large until you filter or sort. */
export function HooksAndRails() {
  return (
    <ProductList
      title="Everything on the shelf"
      products={things.map((t) => ({
        ...t,
        href: `#${t.id}`,
        featured: t.id === 'rail',
        is: { fixes: wall.includes(t.id) ? 'wall' : 'line' },
      }))}
      filters={[
        {
          id: 'fixes',
          label: 'Fixes to',
          options: [
            { value: 'wall', label: 'A wall' },
            { value: 'line', label: 'A bar or a line' },
          ],
        },
      ]}
    />
  )
}
