import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

/*
 * Stand-ins for screenshots, made of real parts so they follow the theme.
 * Replace each with a picture: <img src="…" alt="…" className="size-full object-cover" />
 */

const still = 'pointer-events-none relative size-full select-none overflow-hidden'

/** A shared flat: who paid, and who gets what back. */
export function LedgerPicture() {
  const rows = [
    ['Ida', 'Electricity, November', '84.20'],
    ['Marek', 'Bread, milk, coffee', '23.65'],
    ['Suri', 'New hinge for the oven', '11.90'],
  ] as const
  return (
    <div inert className={cn(still, 'grid place-items-center bg-brand-soft p-[8%]')}>
      <div className="w-full max-w-sm rounded-xl bg-popover p-5 text-popover-foreground shadow-md">
        <p className="font-semibold">Storgata 14</p>
        <ul className="mt-2 divide-y text-sm">
          {rows.map(([who, what, sum]) => (
            <li key={who} className="flex items-center gap-3 py-2.5">
              <Avatar name={who} size="xs" />
              <span className="min-w-0 flex-1 truncate">{what}</span>
              <span className="tabular-nums">{sum}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm">
            Marek owes you <span className="font-semibold tabular-nums">16.27</span>
          </p>
          <Button size="sm" tabIndex={-1}>
            Settle up
          </Button>
        </div>
      </div>
    </div>
  )
}

/** A week of a rehearsal room. */
export function RotaPicture() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const slots: [day: number, from: number, long: number, name: string, tone: string][] = [
    [0, 1, 3, 'Choir', 'bg-chart-1/20 border-chart-1'],
    [1, 0, 2, 'Drums', 'bg-chart-4/20 border-chart-4'],
    [1, 3, 3, 'The Alders', 'bg-chart-3/20 border-chart-3'],
    [2, 2, 4, 'Brass band', 'bg-chart-2/20 border-chart-2'],
    [3, 0, 3, 'Choir', 'bg-chart-1/20 border-chart-1'],
    [4, 1, 2, 'Drums', 'bg-chart-4/20 border-chart-4'],
    [4, 4, 2, 'Open', 'bg-transparent border-border-strong border-dashed'],
  ]
  return (
    <div inert className={cn(still, 'bg-sunken pt-[7%] pl-[7%]')}>
      <div className="grid h-full w-[34rem] grid-cols-5 grid-rows-[auto_1fr] rounded-tl-xl bg-card text-card-foreground shadow-md">
        {days.map((d) => (
          <p key={d} className="border-b px-3 py-2 font-medium text-sm not-last:border-r">
            {d}
          </p>
        ))}
        {days.map((d, i) => (
          <div key={d} className="relative not-last:border-r">
            {slots
              .filter(([day]) => day === i)
              .map(([, from, long, name, tone]) => (
                <span
                  key={name}
                  className={cn(
                    'absolute inset-x-1 rounded-sm border-l-2 px-2 py-1 font-medium text-xs',
                    tone,
                  )}
                  style={{ top: `${from * 14 + 3}%`, height: `${long * 14 - 2}%` }}
                >
                  {name}
                </span>
              ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** The climb of a trail run, drawn from its heights. */
export function TrailPicture() {
  const heights = [
    12, 14, 20, 30, 34, 31, 38, 52, 66, 74, 71, 58, 60, 72, 86, 92, 80, 61, 44, 36, 28, 24, 18, 15,
  ]
  const pts = heights.map((h, i) => `${(i / (heights.length - 1)) * 400},${250 - h * 1.7}`)
  return (
    <div inert className={cn(still, 'bg-foreground text-background')}>
      <div className="absolute top-[8%] left-[7%] grid gap-0.5">
        <p className="type-display text-4xl tabular-nums">1,240 m</p>
        <p className="text-sm opacity-70">up, over 19.4 km</p>
      </div>
      <svg
        viewBox="0 0 400 250"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[72%] w-full"
      >
        <polygon points={`0,250 ${pts.join(' ')} 400,250`} className="fill-background/15" />
        <polyline
          points={pts.join(' ')}
          className="fill-none stroke-background"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="absolute top-[45%] left-[63.2%] size-3.5 -translate-x-1/2 rounded-full border-2 border-foreground bg-brand" />
    </div>
  )
}

/** A text editor with remarks beside the lines they are about. */
export function MarginPicture() {
  return (
    <div inert className={cn(still, 'bg-background px-[8%] py-[9%]')}>
      <div className="grid w-[33rem] grid-cols-[17rem_12rem] gap-6">
        <div className="grid content-start gap-3 text-sm">
          <p className="type-display text-2xl">On borrowed ladders</p>
          <p>
            My neighbour owns the only ladder in the street.{' '}
            <mark className="bg-brand-soft text-foreground">He has never climbed it.</mark> It hangs in his
            hall, and on Saturdays there is a queue.
          </p>
          <p className="text-muted-foreground">
            I asked him once why he keeps it, and he looked at me as if I had asked about his arm.
          </p>
        </div>
        <div className="mt-13 border-brand border-l-2 pl-3 text-sm">
          <p className="font-medium">Pia</p>
          <p className="text-muted-foreground">Start here. Everything before this line is warming up.</p>
          <Badge variant="brand" className="mt-2">
            Answered
          </Badge>
        </div>
      </div>
    </div>
  )
}
