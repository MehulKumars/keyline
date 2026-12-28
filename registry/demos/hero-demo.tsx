import { type CSSProperties, useState } from 'react'
import { HeroDemo } from '@/components/blocks/hero-demo'
import { NumberRoll } from '@/components/motion/number-roll'
import { Button, buttonVariants } from '@/components/ui/button'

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
  'relative grid min-w-0 grid-rows-[3rem_repeat(9,2.5rem)] gap-1 md:grid-cols-[9rem_repeat(9,minmax(0,1fr))] md:grid-rows-none md:gap-1.5'

/** The hours you picked, as one block laid over the buttons. Clicks go through to them. */
function Booked({ pick }: { pick: Pick }) {
  const first = HOURS.indexOf(pick.from) + 2
  const last = HOURS.indexOf(pick.to) + 3
  return (
    <div
      aria-hidden="true"
      style={{ '--at': `${first} / ${last}` } as CSSProperties}
      className="pointer-events-none absolute inset-0 flex min-w-0 flex-col justify-center overflow-hidden rounded-sm bg-brand px-1 text-brand-foreground text-xs transition-[opacity,scale] duration-base ease-out max-md:items-center max-md:[grid-row:var(--at)] md:px-3 md:[grid-column:var(--at)] starting:scale-97 starting:opacity-0"
    >
      <span className="font-semibold text-sm">You</span>
      {pick.to > pick.from && (
        <span className="max-md:hidden">
          {clock(pick.from)} to {clock(pick.to + 1)}
        </span>
      )}
    </div>
  )
}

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
        <p className="font-semibold text-lg">Low Door, Tuesday evening</p>
        <p className="text-muted-foreground text-sm">14 January</p>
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
              return (
                <Button
                  key={h}
                  variant="outline"
                  aria-pressed={pick?.room === r && h >= pick.from && h <= pick.to}
                  aria-label={`${r.name}, ${clock(h)}`}
                  onClick={() => choose(r, h)}
                  className="group/hour h-full w-full rounded-sm border-border bg-transparent px-0 hover:border-brand-line hover:bg-brand-soft md:h-16"
                >
                  <span className="text-brand-text text-sm opacity-0 transition-opacity duration-quick group-hover/hour:opacity-100">
                    £{r.price}
                  </span>
                </Button>
              )
            })}
            {pick?.room === r && <Booked pick={pick} key={`${pick.from}-${pick.to}`} />}
          </div>
        ))}
      </div>
      <div className="flex min-h-20 items-center justify-between gap-6 border-t bg-sunken px-4 py-3 sm:px-6">
        <p aria-live="polite" className="min-w-0">
          {!pick
            ? 'Pick an hour to see the price.'
            : held
              ? `${pick.room.name} is held for you until ${clock(pick.from - 1)}.`
              : `${pick.room.name}, ${clock(pick.from)} to ${clock(pick.to + 1)}`}
        </p>
        {pick && (
          <div className="flex shrink-0 items-center gap-4 sm:gap-6">
            <span className="type-display text-3xl">
              £<NumberRoll value={pick.room.price * (pick.to - pick.from + 1)} />
            </span>
            <Button variant="outline" onClick={() => setHeld(!held)}>
              {held ? 'Let it go' : 'Hold this room'}
            </Button>
          </div>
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
