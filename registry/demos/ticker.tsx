import { Ticker } from '@/components/motion/ticker'

const BREADS = [
  ['Rye with caraway', '6:00'],
  ['White tin loaf', '6:30'],
  ['Seeded spelt', '7:15'],
  ['Milk rolls', '7:30'],
  ['Sourdough, two days old', '8:00'],
  ['Walnut and fig', '9:00'],
  ['Focaccia', '11:00'],
]

/** Point at the row or press its button and it stops. */
export function OutOfTheOven() {
  return (
    <div className="w-full border-border border-y py-4">
      <Ticker label="When each bread comes out of the oven" gapClassName="gap-12">
        {BREADS.map(([bread, time]) => (
          <p key={bread} className="whitespace-nowrap text-2xl">
            <span className="font-medium">{bread}</span>{' '}
            <span className="text-muted-foreground tabular-nums">{time}</span>
          </p>
        ))}
      </Ticker>
    </div>
  )
}
