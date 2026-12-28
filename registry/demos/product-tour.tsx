import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { ProductTour, useTourOnce } from '@/components/motion/product-tour'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

const stops = [
  {
    target: '[data-tour=search]',
    title: 'Look up a plot or a name',
    text: 'Type a plot number, a surname or a crop. It also finds people who gave their plot back.',
  },
  {
    target: '[data-tour=water]',
    title: 'Who has not paid for water',
    text: 'These are counted from the meter you read in October, not from last year.',
  },
  {
    target: '[data-tour=offer]',
    title: 'Give away a free plot',
    text: 'It offers the plot to the first person on the waiting list and holds it for ten days.',
  },
]

const plots = [
  { plot: '4', who: 'Amara Osei', crop: 'Beans, chard', open: 0 },
  { plot: '7', who: 'Tomasz Lewandowski', crop: 'Potatoes', open: 18 },
  { plot: '12', who: 'Ruth and Ben Hallam', crop: 'Dahlias, garlic', open: 0 },
  { plot: '15', who: 'Mei Tanaka', crop: 'Raspberries', open: 22 },
]

/** The first minute of a new treasurer of an allotment club. Every light falls on the real control. */
export function FirstVisit() {
  const tour = useTourOnce('allotment-1')
  return (
    <div className="grid w-full max-w-2xl gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto font-semibold text-lg">Plots</h3>
        <Button variant="ghost" onClick={tour.start}>
          Show me around
        </Button>
        <Button data-tour="offer">Offer plot 9</Button>
      </div>
      <label
        data-tour="search"
        className="flex h-control-md items-center gap-2 rounded-md border border-input px-3 text-sm focus-within:ring-2 focus-within:ring-ring"
      >
        <MagnifyingGlassIcon className="shrink-0 text-muted-foreground" />
        <input
          aria-label="Find a plot"
          placeholder="Plot, name or crop"
          className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </label>
      <ul className="grid text-sm">
        {plots.map((p) => (
          <li key={p.plot} className="grid grid-cols-[2rem_1fr_auto] gap-3 border-border border-t py-3">
            <span className="text-muted-foreground tabular-nums">{p.plot}</span>
            <span className="min-w-0">
              <span className="font-medium">{p.who}</span>
              <span className="block text-muted-foreground">{p.crop}</span>
            </span>
            <span className={cn('tabular-nums', p.open ? 'text-warning-text' : 'text-muted-foreground')}>
              {p.open ? `€${p.open} open` : 'Paid'}
            </span>
          </li>
        ))}
      </ul>
      <p data-tour="water" className="justify-self-start text-sm">
        2 plots still owe €40 for water.
      </p>
      <ProductTour open={tour.open} onClose={tour.close} stops={stops} doneLabel="Start working" />
    </div>
  )
}
