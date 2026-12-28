import { type CSSProperties, useState } from 'react'
import { HeroDemo } from '@/components/blocks/hero-demo'
import { NumberRoll } from '@/components/motion/number-roll'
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
  'relative grid min-w-0 grid-rows-[3.25rem_repeat(9,2.75rem)] md:grid-cols-[12rem_repeat(9,minmax(0,1fr))] md:grid-rows-none'
/** One hour, or several. The line belongs to the timetable, and what is inside it floats free of it. */
const slot = 'min-w-0 border-t p-0.5 md:h-18 md:border-t-0 md:border-l md:p-1'

/** The hours you picked, as one block laid over the buttons. Clicks go through to them. */
function Booked({ pick }: { pick: Pick }) {
  const first = HOURS.indexOf(pick.from) + 2
  const last = HOURS.indexOf(pick.to) + 3
  return (
    <div
      aria-hidden="true"
      style={{ '--at': `${first} / ${last}` } as CSSProperties}
      className={cn(
        slot,
        'pointer-events-none absolute inset-0 border-transparent max-md:[grid-row:var(--at)] md:[grid-column:var(--at)]',
      )}
    >
      <div className="flex size-full flex-col justify-center overflow-hidden rounded-sm bg-brand px-1 text-brand-foreground text-xs transition-[opacity,scale] duration-base ease-out max-md:items-center md:px-3 starting:scale-97 starting:opacity-0">
        <span className="font-semibold text-sm">You</span>
        {pick.to > pick.from && (
          <span className="max-md:hidden">
            {clock(pick.from)} to {clock(pick.to + 1)}
          </span>
        )}
      </div>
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
      <div className="flex items-baseline justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5 md:border-b md:pb-4">
        <p className="font-semibold text-lg">Low Door, Tuesday evening</p>
        <p className="text-muted-foreground text-sm">14 January</p>
      </div>
      <div className="mt-2 grid grid-cols-[3.25rem_repeat(4,minmax(0,1fr))] md:mt-0 md:grid-cols-none">
        <div className={track}>
          <span />
          {HOURS.map((h) => (
            <span
              key={h}
              className="border-t pt-1.5 pl-3 text-muted-foreground text-xs md:border-t-0 md:border-l md:pt-3 md:pb-2 md:pl-2"
            >
              {clock(h)}
            </span>
          ))}
        </div>
        {ROOMS.map((r) => (
          <div key={r.name} className={cn(track, 'max-md:border-l md:border-t')}>
            <div className="flex min-w-0 flex-col justify-center max-md:items-center md:pl-6">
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
                  <div
                    key={h}
                    style={{ '--span': block.to - block.from + 1 } as CSSProperties}
                    className={cn(slot, 'max-md:row-span-(--span) md:col-span-(--span)')}
                  >
                    <p className="flex size-full items-center overflow-hidden rounded-sm bg-foreground/7 px-1 text-muted-foreground text-xs max-md:justify-center max-md:text-center md:px-3">
                      <span className="min-w-0">
                        <span className="sr-only">
                          {r.name}, {clock(block.from)} to {clock(block.to + 1)}, taken by{' '}
                        </span>
                        {block.by}
                      </span>
                    </p>
                  </div>
                )
              return (
                <div key={h} className={slot}>
                  <Button
                    variant="ghost"
                    aria-pressed={pick?.room === r && h >= pick.from && h <= pick.to}
                    aria-label={`${r.name}, ${clock(h)}`}
                    onClick={() => choose(r, h)}
                    className="group/hour size-full rounded-sm px-0 hover:bg-brand-soft"
                  >
                    <span className="font-medium text-brand-text text-sm opacity-0 transition-opacity duration-quick group-hover/hour:opacity-100 group-focus-visible/hour:opacity-100">
                      £{r.price}
                    </span>
                  </Button>
                </div>
              )
            })}
            {pick?.room === r && <Booked pick={pick} key={`${pick.from}-${pick.to}`} />}
          </div>
        ))}
      </div>
      <div className="flex min-h-20 items-center justify-between gap-6 border-t bg-sunken px-4 py-3 sm:px-6">
        <p aria-live="polite" className="min-w-0">
          {pick ? (
            <>
              <span className="block font-semibold">{pick.room.name}</span>
              <span className="block text-muted-foreground text-sm">
                {held
                  ? `Held for you until ${clock(pick.from - 1)}`
                  : `${clock(pick.from)} to ${clock(pick.to + 1)}`}
              </span>
            </>
          ) : (
            'Pick an hour to see the price.'
          )}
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
