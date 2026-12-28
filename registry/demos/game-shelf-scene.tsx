import { GameShelfScene } from '@/components/illustrations/game-shelf-scene'

const games = [
  { name: 'Harbour Night', system: 'Handheld', state: 'Lent to Aylin' },
  { name: 'Tin Orchard', system: 'Handheld', state: 'Boxed, with the map' },
  { name: 'Quarry Run 2', system: 'Cartridge', state: 'Needs a new battery' },
]

/** The head of a private collection, with the list right under it. */
export function Collection() {
  return (
    <section className="w-full max-w-3xl">
      <GameShelfScene />
      <h1 className="type-display mt-8 text-4xl">The shelf</h1>
      <ul className="mt-5 divide-y border-y">
        {games.map((g) => (
          <li
            key={g.name}
            className="grid gap-x-4 py-3 sm:grid-cols-[1fr_8rem_12rem] [&>span]:text-muted-foreground [&>span]:text-sm"
          >
            <b className="font-medium">{g.name}</b>
            <span>{g.system}</span>
            <span>{g.state}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
