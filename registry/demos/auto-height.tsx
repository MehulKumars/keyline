import { useState } from 'react'
import { AutoHeight } from '@/components/motion/auto-height'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/cn'

const ways = [
  { id: 'collect', name: 'Collect from the workshop', price: 'Free' },
  { id: 'van', name: 'Our van, inside the city', price: '€24' },
  { id: 'freight', name: 'Freight', price: 'From €90' },
] as const

/** Each answer needs a different amount of room, and the button below moves with it. */
export function Delivery() {
  const [way, setWay] = useState<(typeof ways)[number]['id']>('collect')
  return (
    <div className="panel w-full max-w-sm p-5">
      <p id="delivery-way" className="mb-2 font-semibold">
        How should the table get to you?
      </p>
      <RadioGroup aria-labelledby="delivery-way" value={way} onValueChange={setWay} className="gap-1">
        {ways.map((w) => (
          // biome-ignore lint/a11y/noLabelWithoutControl: the radio inside is the control
          <label
            key={w.id}
            className={cn(
              '-mx-2 flex items-center gap-2.5 rounded-md px-2 py-2 text-sm',
              way === w.id ? 'bg-muted' : 'hover:bg-muted/60',
            )}
          >
            <RadioGroupItem value={w.id} />
            <span className="flex-1">{w.name}</span>
            <span className="text-muted-foreground">{w.price}</span>
          </label>
        ))}
      </RadioGroup>
      <AutoHeight>
        <div className="pt-3 text-muted-foreground text-sm">
          {way === 'collect' && <p>Open Monday to Friday, 8:00 to 16:30. Bring a blanket.</p>}
          {way === 'van' && (
            <p>
              We ring you the evening before. Two people carry it to the room you choose, put the legs on and
              take the packaging back with us. Stairs are included up to the third floor.
            </p>
          )}
          {way === 'freight' && (
            <ul className="grid gap-1.5">
              <li>Arrives on a pallet, 120 by 220 cm.</li>
              <li>The driver leaves it at the kerb, so have a second person ready.</li>
              <li>You put the legs on yourself. The key is in the box.</li>
              <li>We need the postcode before we can give a price.</li>
              <li>Allow six to nine working days.</li>
            </ul>
          )}
        </div>
      </AutoHeight>
      <Button className="mt-5 w-full">Continue to payment</Button>
    </div>
  )
}
