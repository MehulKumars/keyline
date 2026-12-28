import {
  BandaidsIcon,
  CarrotIcon,
  DropIcon,
  FireIcon,
  FishIcon,
  FlashlightIcon,
  HammerIcon,
  KeyIcon,
  NotebookIcon,
  PlantIcon,
  ShovelIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { InventoryGrid, type InventoryItem } from '@/components/blocks/inventory-grid'

const BAG: (InventoryItem | null)[] = [
  {
    id: 'lamp',
    name: 'Hand lamp',
    picture: <FlashlightIcon />,
    inUse: 'In your hand',
    about: 'Bright enough for one room. The flame can be turned down with F.',
  },
  {
    id: 'match',
    name: 'Matches',
    picture: <FireIcon />,
    count: 7,
    stack: 12,
    about: 'One lights a candle. In the dark, one gives you about four seconds.',
  },
  {
    id: 'oil',
    name: 'Lamp oil',
    picture: <DropIcon />,
    count: 2,
    stack: 3,
    about: 'A flask lasts six minutes, or two if you run.',
  },
  null,
  {
    id: 'key',
    name: 'Nursery key',
    picture: <KeyIcon />,
    about: 'Small, with a blue ribbon. Someone has filed off one of the teeth.',
  },
  {
    id: 'bandage',
    name: 'Bandage',
    picture: <BandaidsIcon />,
    count: 1,
    stack: 3,
    about: 'Stops the bleeding. Takes three seconds, standing still.',
  },
  null,
  {
    id: 'match',
    name: 'Matches',
    picture: <FireIcon />,
    count: 9,
    stack: 12,
    about: 'One lights a candle. In the dark, one gives you about four seconds.',
  },
  {
    id: 'list',
    name: 'List of rooms',
    picture: <NotebookIcon />,
    about: 'Eleven rooms in your aunt’s handwriting. The last one is crossed out.',
  },
  ...Array.from({ length: 6 }, () => null),
]

/** Put the two piles of matches together: seven and nine make twelve, and four stay. */
export function TheBag() {
  const [items, setItems] = useState(BAG)
  const [said, setSaid] = useState('')
  return (
    <div className="dark flex min-h-[40rem] items-center justify-center bg-background px-4 py-10 text-foreground sm:px-10">
      <div className="w-full max-w-4xl">
        <h2 className="type-display mb-6 text-4xl">Your bag</h2>
        <InventoryGrid
          items={items}
          onChange={setItems}
          actions={(item, place) => [
            {
              label: item.id === 'list' ? 'Read' : item.inUse ? 'Put away' : 'Use',
              onSelect: () => setSaid(item.id === 'list' ? 'The hall. The kitchen. The stairs.' : item.name),
            },
            {
              label: 'Leave here',
              onSelect: () => {
                setItems((all) => all.map((x, i) => (i === place ? null : x)))
                setSaid(`${item.name} lies on the floor. It stays there.`)
              },
            },
          ]}
        />
        <p role="status" className="mt-4 min-h-6 text-sm">
          {said}
        </p>
      </div>
    </div>
  )
}

/** The bright kind: the shed of a small farm game, four across for a phone. */
export function TheShed() {
  const [items, setItems] = useState<(InventoryItem | null)[]>([
    {
      id: 'carrot',
      name: 'Carrots',
      picture: <CarrotIcon />,
      count: 24,
      stack: 50,
      about: 'Bram at the stall takes twenty for the soup.',
    },
    {
      id: 'seed',
      name: 'Bean plants',
      picture: <PlantIcon />,
      count: 6,
      stack: 20,
      about: 'Four days to the first beans, three if it rains.',
    },
    { id: 'fish', name: 'Perch', picture: <FishIcon />, count: 1, stack: 5, about: 'The cat has seen it.' },
    null,
    { id: 'spade', name: 'Spade', picture: <ShovelIcon />, about: 'Digs one bed at a time.' },
    { id: 'hammer', name: 'Hammer', picture: <HammerIcon />, about: 'For the fence on the north side.' },
    null,
    null,
  ])
  return (
    <div data-theme="enamel" className="light bg-background px-5 py-10 font-sans text-foreground">
      <div className="mx-auto max-w-sm">
        <h2 className="type-display mb-5 text-3xl">The shed</h2>
        <InventoryGrid
          className="md:grid-cols-1"
          columns={4}
          label="The shed"
          items={items}
          onChange={setItems}
        />
      </div>
    </div>
  )
}
