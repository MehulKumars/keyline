'use client'

/*
 * Who is looking: someone whose coat has been on a chair for a year and who finally wants a hook.
 * What they came to do: buy one that holds, and know when it comes.
 * What they must see first: this week's hook, large, with its price and a way to buy it.
 */
import { BasketIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Basket, type BasketLine, basketTotal } from '@/components/blocks/basket'
import { ProductDetail } from '@/components/blocks/product-detail'
import { ProductList } from '@/components/blocks/product-list'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import {
  Bracket,
  CoatHook,
  CoatHookSide,
  CoatOnHook,
  PegRail,
  Pegs,
  SHooks,
  Twine,
} from '@/components/pages/shop-pictures'
import { Button } from '@/components/ui/button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Toaster, toast } from '@/components/ui/toast'
import { addUp } from '@/lib/money'
import { unwired } from '@/lib/unwired'

/** Replace all of this with your own. */
const content = {
  name: 'Hangs',
  belief: 'We only sell things that hold up other things.',
  links: [
    { label: 'Hooks and rails', href: '#all' },
    { label: 'Which screw for which wall', href: '#walls' },
  ],
  leading: {
    name: 'Long coat hook',
    line: 'Two arms, so the scarf does not end up under the coat. Cast iron, and it holds a wet winter coat with full pockets.',
    price: 480,
    priceNote: 'with two screws and wall plugs',
    delivery: 'Order by 2 pm and it leaves today. Delivery is ₹60, free from ₹1,500.',
    options: [
      {
        id: 'finish',
        label: 'Finish',
        values: [
          { value: 'raw', label: 'Raw iron', picture: 'front' },
          { value: 'painted', label: 'Painted', picture: 'painted' },
          { value: 'zinc', label: 'Zinc', picture: 'zinc', soldOut: 'Back on 12 January' },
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
    ],
    facts: [
      ['Holds', '15 kg in brick, 6 kg in plasterboard'],
      ['Stands out', '62 mm from the wall'],
      ['Care', 'Wipe it. If it rusts, a drop of oil'],
    ],
  },
  listTitle: 'The rest of the shelf',
  walls: {
    title: 'Which screw for which wall',
    rows: [
      ['Brick or concrete', 'Drill 6 mm, push in the plug, then the long screw.'],
      ['Plasterboard', 'Use the folding plug and stay under 6 kg.'],
      ['Wood', 'No plug. Drill 3 mm first so it does not split.'],
      ['Tile', 'Tape over the spot, drill slowly, no hammer.'],
    ],
  },
  closing: 'If it falls down, write to us.',
  footer: [
    { label: 'Delivery and returns', href: '#delivery' },
    { label: 'Fixing help', href: '#walls' },
    { label: 'Contact', href: '#contact' },
  ],
  note: 'Hangs is an invented shop.',
}

const products = [
  {
    id: 'rail',
    href: '#rail',
    name: 'Peg rail, four pegs',
    line: 'Beech, 60 cm. The pegs unscrew.',
    price: 1250,
    featured: true,
    media: <PegRail />,
    is: { for: 'wall', holds: 'heavy' },
  },
  {
    id: 'twine',
    href: '#twine',
    name: 'Cotton twine',
    line: '100 m, does not melt',
    price: 180,
    media: <Twine />,
    is: { for: 'line', holds: 'light' },
  },
  {
    id: 'pegs',
    href: '#pegs',
    name: 'Beech pegs',
    line: 'Twenty, steel spring',
    price: 220,
    media: <Pegs />,
    is: { for: 'line', holds: 'light' },
  },
  {
    id: 'bracket',
    href: '#bracket',
    name: 'Shelf bracket',
    line: 'One. You need two',
    price: 390,
    media: <Bracket />,
    is: { for: 'wall', holds: 'heavy' },
  },
  {
    id: 's-hooks',
    href: '#s-hooks',
    name: 'S-hooks',
    line: 'Six, for a 20 mm bar',
    price: 260,
    media: <SHooks />,
    is: { for: 'bar', holds: 'heavy' },
  },
]

export interface ShopPageProps {
  /** Opens the checkout with what is in the basket. */
  onCheckout?: (lines: BasketLine[]) => void
}

export function ShopPage({ onCheckout }: ShopPageProps) {
  const [lines, setLines] = useState<BasketLine[]>([])
  const [open, setOpen] = useState(false)
  const count = lines.reduce((sum, l) => sum + l.quantity, 0)

  const add = (choice: Record<string, string>, quantity: number) => {
    const labels = content.leading.options.map((o) => o.values.find((v) => v.value === choice[o.id]))
    const id = labels.map((v) => v?.value).join('-')
    const extra = labels.reduce((sum, v) => sum + (v && 'extra' in v ? (v.extra ?? 0) : 0), 0)
    const old = lines.find((l) => l.id === id)
    setLines(
      old
        ? lines.map((l) => (l === old ? { ...l, quantity: l.quantity + quantity } : l))
        : [
            ...lines,
            {
              id,
              name: content.leading.name,
              detail: labels.map((v) => v?.label).join(', '),
              price: addUp([content.leading.price, extra]),
              quantity,
              media: <CoatHook finish={choice.finish === 'painted' ? 'painted' : 'raw'} />,
            },
          ],
    )
  }

  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader
        sticky
        logo={<span className="type-display text-2xl">{content.name}</span>}
        homeLabel={`${content.name}, home`}
        links={content.links}
        action={
          <Button variant={count ? 'primary' : 'secondary'} onClick={() => setOpen(true)}>
            <BasketIcon weight="bold" /> Basket
            {count > 0 && <span className="tabular-nums">{count}</span>}
          </Button>
        }
      />
      <main>
        <div className="mx-auto max-w-[var(--page-width,72rem)] px-4 pt-4 pb-20 sm:px-6 md:pt-8 md:pb-28">
          <ProductDetail
            name={content.leading.name}
            line={content.leading.line}
            price={content.leading.price}
            priceNote={content.leading.priceNote}
            delivery={content.leading.delivery}
            options={content.leading.options}
            pictures={[
              { id: 'front', label: 'Raw iron, from the front', media: <CoatHook ground="brand" /> },
              { id: 'coat', label: 'With a raincoat on it', media: <CoatOnHook /> },
              { id: 'side', label: 'From the side, with its height', media: <CoatHookSide /> },
              { id: 'painted', label: 'Painted', media: <CoatHook finish="painted" /> },
              { id: 'zinc', label: 'In zinc', media: <CoatHook finish="zinc" /> },
            ]}
            onAdd={add}
            basketAction={
              <Button variant="link" onClick={() => setOpen(true)}>
                Open basket
              </Button>
            }
          >
            <DescriptionList>
              {content.leading.facts.map(([term, text]) => (
                <DescriptionItem key={term} term={term}>
                  {text}
                </DescriptionItem>
              ))}
            </DescriptionList>
          </ProductDetail>
        </div>
        <div className="bg-brand py-14 text-brand-foreground md:py-20">
          <p className="type-display mx-auto max-w-[var(--page-width,72rem)] text-balance px-4 text-6xl sm:px-6">
            {content.belief}
          </p>
        </div>
        <div
          id="all"
          className="mx-auto max-w-[var(--page-width,72rem)] scroll-mt-16 px-4 py-20 sm:px-6 md:py-24"
        >
          <ProductList
            title={content.listTitle}
            products={products}
            filters={[
              {
                id: 'for',
                label: 'Fixes to',
                options: [
                  { value: 'wall', label: 'A wall' },
                  { value: 'bar', label: 'A bar' },
                  { value: 'line', label: 'A line' },
                ],
              },
              {
                id: 'holds',
                label: 'Holds',
                options: [
                  { value: 'light', label: 'Light things' },
                  { value: 'heavy', label: 'Heavy things' },
                ],
              },
            ]}
          />
        </div>
        <section id="walls" className="scroll-mt-16 border-t py-16 md:py-20">
          <div className="mx-auto grid max-w-[var(--page-width,72rem)] gap-x-16 gap-y-8 px-4 sm:px-6 md:grid-cols-[1fr_2fr]">
            <h2 className="type-display text-balance text-3xl">{content.walls.title}</h2>
            <dl className="divide-y border-y">
              {content.walls.rows.map(([wall, how]) => (
                <div key={wall} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]">
                  <dt className="font-semibold">{wall}</dt>
                  <dd className="text-muted-foreground">{how}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter closing={content.closing} links={content.footer} note={content.note} />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Basket</SheetTitle>
          </SheetHeader>
          <SheetBody>
            <Basket
              lines={lines}
              onLinesChange={setLines}
              delivery={basketTotal(lines) >= 1500 ? 0 : 60}
              note="Send it back within 30 days, even with a hole drilled."
              action={
                <Button
                  size="lg"
                  onClick={() => (onCheckout ? onCheckout(lines) : toast(unwired('ShopPage', 'onCheckout')))}
                >
                  Go to checkout
                </Button>
              }
              emptyAction={
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Back to the shop
                </Button>
              }
            />
          </SheetBody>
        </SheetContent>
      </Sheet>
      <Toaster />
    </div>
  )
}
