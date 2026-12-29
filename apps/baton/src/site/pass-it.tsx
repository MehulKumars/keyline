import { ArrowCounterClockwiseIcon, CheckIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Baton } from '../app/bits'
import { firstName, read } from '../data/store'
import { type Leg, Relay } from './relay'

const DAYS = [2, 1, 3, 1, 2, 4]
const FIRST: Leg[] = [
  { who: 'sw', days: 1 },
  { who: 'hs', days: 2 },
]

/** One issue to play with. Every press passes it on, and the line grows by the days that went by. */
export function PassIt() {
  const [legs, setLegs] = useState<Leg[]>(FIRST)
  const [done, setDone] = useState(false)
  const now = legs.at(-1)?.who ?? null
  const total = legs.reduce((n, leg) => n + leg.days, 0)
  const full = legs.length >= 7
  const people = new Set(legs.map((leg) => leg.who)).size
  const longest = [...legs].sort((a, b) => b.days - a.days)[0]
  return (
    <div className="rounded-xl border bg-card p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-6">
        <h3 className="font-semibold text-lg">The ticket machine at pier 3 prints blank tickets</h3>
        <p role="status" className="text-muted-foreground tabular-nums">
          {done
            ? `Finished on day ${total}, by ${people} ${people === 1 ? 'person' : 'people'}. It lay longest with ${firstName(longest?.who)}.`
            : `Day ${total}. ${firstName(now)} has it.`}
        </p>
      </div>
      <Relay
        legs={legs}
        of={15}
        open={!done}
        className="min-h-20 transition-[width] duration-panel ease-out max-sm:min-h-0 max-sm:pb-6"
      />
      <div className="flex flex-wrap items-center gap-2 border-t pt-5">
        {done || full ? (
          <p className="mr-auto text-muted-foreground text-sm">
            {done
              ? 'The line stays with the issue, so next time you know who to ask.'
              : 'Seven stops are enough for one ticket machine.'}
          </p>
        ) : (
          <>
            <span className="mr-1 text-muted-foreground text-sm">Pass it to</span>
            {read()
              .people.filter((p) => p.id !== now)
              .slice(0, 6)
              .map((p) => (
                <Button
                  key={p.id}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setLegs([...legs, { who: p.id, days: DAYS[legs.length % DAYS.length] as number }])
                  }
                >
                  <Baton who={p.id} /> {firstName(p.id)}
                </Button>
              ))}
          </>
        )}
        {!done && legs.length > 1 && (
          <Button size="sm" className="ml-auto" onClick={() => setDone(true)}>
            <CheckIcon /> Finish it
          </Button>
        )}
        {done && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setLegs(FIRST)
              setDone(false)
            }}
          >
            <ArrowCounterClockwiseIcon /> Again
          </Button>
        )}
      </div>
    </div>
  )
}
