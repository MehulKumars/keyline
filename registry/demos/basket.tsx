import { useState } from 'react'
import { Basket, type BasketLine } from '@/components/blocks/basket'
import { CoatHook, PegRail, Twine } from '@/components/pages/shop-pictures'
import { Button } from '@/components/ui/button'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/toast'

const start: BasketLine[] = [
  {
    id: 'hook',
    name: 'Long coat hook',
    detail: 'Raw iron, 140 mm',
    price: 480,
    quantity: 2,
    media: <CoatHook />,
    href: '#hook',
  },
  {
    id: 'rail',
    name: 'Peg rail, four pegs',
    detail: 'Beech, 60 cm',
    price: 1250,
    quantity: 1,
    max: 1,
    media: <PegRail />,
  },
  { id: 'twine', name: 'Cotton twine', detail: '100 m', price: 180, quantity: 1, media: <Twine /> },
]

/** Take something out, then use Undo. */
export function OnAPage() {
  const [lines, setLines] = useState(start)
  return (
    <div className="mx-auto max-w-5xl">
      <Basket
        title="Basket"
        lines={lines}
        onLinesChange={setLines}
        delivery={0}
        note="Send anything back within 30 days."
        action={<Button size="lg">Go to checkout</Button>}
        emptyAction={
          <Button variant="outline" onClick={() => setLines(start)}>
            See hooks and rails
          </Button>
        }
      />
      <Toaster />
    </div>
  )
}

export function InASheet() {
  const [lines, setLines] = useState(start)
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>Open basket</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Basket</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <Basket
            lines={lines}
            onLinesChange={setLines}
            delivery={60}
            action={<Button size="lg">Go to checkout</Button>}
          />
        </SheetBody>
      </SheetContent>
      <Toaster />
    </Sheet>
  )
}

export function NothingInIt() {
  return (
    <div className="mx-auto max-w-xl">
      <Basket
        lines={[]}
        onLinesChange={() => {}}
        action={null}
        emptyAction={<Button variant="outline">See hooks and rails</Button>}
      />
    </div>
  )
}
