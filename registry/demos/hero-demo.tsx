import { type CSSProperties, useState } from 'react'
import { HeroDemo } from '@/components/blocks/hero-demo'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'

const HOURS = [14, 15, 16, 17, 18, 19, 20, 21, 22]
const ROOMS = [
  { name: 'Boiler', size: 6, price: 14, taken: [{ from: 17, to: 19, by: 'Brass band' }] },
  {
    name: 'Arch',
    size: 10,
    price: 19,
    taken: [
      { from: 14, to: 15, by: 'Choir' },
      { from: 21, to: 21, by: 'Kettle Lane' },
    ],
  },
  { name: 'Attic', size: 3, price: 9, taken: [{ from: 16, to: 16, by: 'Drum lesson' }] },
  { name: 'Long room', size: 16, price: 26, taken: [{ from: 18, to: 20, by: 'Theatre group' }] },
]
type Room = (typeof ROOMS)[number]
type Pick = { room: Room; from: number; to: number }

const clock = (h: number) => `${h}:00`
/** A row per room on a wide screen, a column per room on a phone. */
const track =
  'grid min-w-0 grid-rows-[3rem_repeat(9,2.5rem)] gap-1 md:grid-cols-[9rem_repeat(9,minmax(0,1fr))] md:grid-rows-none md:gap-1.5'

/** One evening at a rehearsal studio. Click an hour, then another in the same room to stay longer. */
function Booker() {
  const [pick, setPick] = useState<Pick | null>({ room: ROOMS[2] as Room, from: 19, to: 20 })
  const [held, setHeld] = useState(false)

  const choose = (room: Room, h: number) => {
    setHeld(false)
    const same = pick?.room === room
    if (same && pick.from === h && pick.to === h) return setPick(null)
    if (same && (h < pick.from || h > pick.to)) {
      const next = { room, from: Math.min(pick.from, h), to: Math.max(pick.to, h) }
      if (!room.taken.some((t) => t.from <= next.to && t.to >= next.from)) return setPick(next)
    }
    setPick({ room, from: h, to: h })
  }

  return (
    <div className="panel flex flex-col overflow-hidden">
      <div className="flex items-baseline justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5">
        <p className="font-semibold text-lg">Tuesday 14 January</p>
        <p className="text-muted-foreground text-sm">Low Door, all rooms</p>
      </div>
      <div className="grid grid-cols-[2.75rem_repeat(4,minmax(0,1fr))] gap-1 px-3 py-4 sm:px-6 sm:py-5 md:grid-cols-none md:gap-1.5">
        <div className={track}>
          <span />
          {HOURS.map((h) => (
            <span key={h} className="self-center text-muted-foreground text-xs">
              {clock(h)}
            </span>
          ))}
        </div>
        {ROOMS.map((r) => (
          <div key={r.name} className={track}>
            <div className="flex min-w-0 flex-col justify-center max-md:items-center">
              <span className="font-medium max-md:text-xs">{r.name}</span>
              <span className="text-muted-foreground text-xs">
                <span className="max-md:hidden">{r.size} people, </span>£{r.price}
                <span className="max-md:hidden"> an hour</span>
              </span>
            </div>
            {HOURS.map((h) => {
              const block = r.taken.find((t) => h >= t.from && h <= t.to)
              if (block && block.from !== h) return null
              if (block)
                return (
                  <p
                    key={h}
                    style={{ '--span': block.to - block.from + 1 } as CSSProperties}
                    className="flex min-w-0 items-center overflow-hidden rounded-sm bg-muted px-2 text-muted-foreground text-xs max-md:row-span-(--span) max-md:justify-center max-md:text-center md:col-span-(--span) md:h-16 md:px-3"
                  >
                    <span className="min-w-0">
                      <span className="sr-only">
                        {r.name}, {clock(block.from)} to {clock(block.to + 1)}, taken by{' '}
                      </span>
                      {block.by}
                    </span>
                  </p>
                )
              const on = pick?.room === r && h >= pick.from && h <= pick.to
              return (
                <Button
                  key={h}
                  variant="outline"
                  aria-pressed={on}
                  aria-label={`${r.name}, ${clock(h)}`}
                  onClick={() => choose(r, h)}
                  className={cn(
                    'h-full w-full rounded-sm border-border px-0 hover:border-border-strong md:h-16',
                    on && 'border-brand bg-brand hover:border-brand-hover hover:bg-brand-hover',
                  )}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex min-h-16 items-center justify-between gap-6 border-t px-4 py-3 sm:px-6">
        <p aria-live="polite">
          {!pick
            ? 'Pick an hour to see the price.'
            : held
              ? `${pick.room.name} is held for you until ${clock(pick.from - 1)}.`
              : `${pick.room.name}, ${clock(pick.from)} to ${clock(pick.to + 1)}, £${pick.room.price * (pick.to - pick.from + 1)}`}
        </p>
        {pick && !held && (
          <Button variant="secondary" onClick={() => setHeld(true)}>
            Hold this room
          </Button>
        )}
      </div>
    </div>
  )
}

export function RoomBooker() {
  return (
    <HeroDemo
      title="A booking page for rehearsal rooms, live in your browser"
      detail="That is the whole booking. Your version has your rooms, your prices and your opening hours, and the money goes straight to your bank."
      action={
        <a href="#add" className={buttonVariants({ size: 'lg' })}>
          Add your rooms
        </a>
      }
    >
      <Booker />
    </HeroDemo>
  )
}
