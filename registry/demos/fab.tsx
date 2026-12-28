'use client'

import { PlusIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { Fab } from '@/components/ui/fab'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item'
import { PhoneFrame } from '@/components/ui/safe-area'
import { ScreenHeader } from '@/components/ui/screen-header'

const costs = [
  ['Mountain hut, two nights', 'Ines paid for 4', '312.00'],
  ['Train to the valley', 'Bo paid for 4', '96.40'],
  ['Bread, cheese and apples', 'You paid for 4', '41.15'],
  ['Cable car, one way', 'You paid for 3', '54.00'],
  ['Soup at the pass', 'Karim paid for 4', '38.60'],
  ['Map and a new lace', 'Ines paid for 2', '17.90'],
  ['Post bus', 'Bo paid for 4', '22.00'],
  ['Camping gas', 'You paid for 4', '9.50'],
  ['Phone box museum', 'Karim paid for 2', '8.00'],
  ['Ice cream', 'Bo paid for 4', '14.20'],
] as const

/** The words fold away while scrolling down and return on the way up. */
export function TripCosts() {
  const scroller = useRef<HTMLDivElement>(null)
  const [added, setAdded] = useState(0)
  return (
    <PhoneFrame>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-28">
        <ScreenHeader
          title="Autumn hike"
          description="You get back 41.30 euros"
          backLabel="Trips"
          onBack={() => {}}
        />
        <ItemGroup className="px-5">
          {Array.from({ length: added }, (_, i) => (
            <Item key={`new-${added - i}`}>
              <ItemContent>
                <ItemTitle>New cost</ItemTitle>
                <ItemDescription>You paid for 4</ItemDescription>
              </ItemContent>
              <span className="text-muted-foreground tabular-nums">0.00</span>
            </Item>
          ))}
          {costs.map(([what, who, sum]) => (
            <Item key={what}>
              <ItemContent>
                <ItemTitle>{what}</ItemTitle>
                <ItemDescription>{who}</ItemDescription>
              </ItemContent>
              <span className="tabular-nums">{sum}</span>
            </Item>
          ))}
        </ItemGroup>
      </div>
      <Fab icon={PlusIcon} label="Add a cost" scroller={scroller} onClick={() => setAdded((n) => n + 1)} />
    </PhoneFrame>
  )
}
