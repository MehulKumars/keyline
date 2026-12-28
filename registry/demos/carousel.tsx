import { Contours } from '@/components/backgrounds/contours'
import { Carousel } from '@/components/ui/carousel'

const walks = [
  {
    name: 'Heron Ridge loop',
    fact: '11.4 km, 420 m up',
    note: 'Shade until noon. The spring at the saddle runs until June.',
    seed: 4,
  },
  {
    name: 'Old quarry and back',
    fact: '6.2 km, 180 m up',
    note: 'Wide track, good with a pram up to the gate.',
    seed: 11,
  },
  {
    name: 'Three lakes',
    fact: '17.8 km, 640 m up',
    note: 'Start before eight. The last bus leaves the north shore at 18:20.',
    seed: 23,
  },
  {
    name: 'Mill valley',
    fact: '8.5 km, 210 m up',
    note: 'The lower bridge is closed, use the ford 300 m upstream.',
    seed: 31,
  },
]

/** The next card peeks in, so it is clear there is more. */
export function Walks() {
  return (
    <div className="w-full max-w-2xl">
      <Carousel
        label="Walks near you"
        slideLabels={walks.map((w) => w.name)}
        slideClassName="basis-[85%] sm:basis-[46%]"
      >
        {walks.map((walk) => (
          <article
            key={walk.name}
            className="grid h-full grid-rows-[auto_1fr] overflow-hidden rounded-xl border"
          >
            <div className="relative isolate aspect-[16/10] bg-sunken">
              <Contours seed={walk.seed} tone="ink" />
            </div>
            <div className="grid content-start gap-1 p-4 text-sm">
              <h3 className="font-semibold text-base">{walk.name}</h3>
              <p className="tabular-nums">{walk.fact}</p>
              <p className="text-muted-foreground">{walk.note}</p>
            </div>
          </article>
        ))}
      </Carousel>
    </div>
  )
}
