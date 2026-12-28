import { useState } from 'react'
import { ObjectiveTracker } from '@/components/blocks/objective-tracker'
import { HallScene, TracksScene } from '@/components/pages/game-scenes'
import { Button } from '@/components/ui/button'

/** Go on, and see a step close and the next one light up. */
export function InTheCorner() {
  const [n, setN] = useState(1)
  const candles = Math.min(3, Math.max(0, n - 1))
  return (
    <div className="p-4 sm:p-6">
      <div className="dark relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-background text-foreground sm:aspect-video">
        <HallScene label="A corridor with one open door" />
        <div className="absolute top-0 left-0 max-w-full bg-background/80 p-5">
          <ObjectiveTracker
            title="Get Ines out before the oil is gone"
            steps={[
              { id: 'list', label: 'Find the list of rooms', done: n > 0 },
              { id: 'candles', label: 'Light the candles on the stairs', count: [candles, 3], done: n > 3 },
              { id: 'door', label: 'Open the nursery', away: 'Upstairs', done: n > 4 },
              { id: 'clock', label: 'Stop the clock in the hall', optional: true },
            ]}
          />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" onClick={() => setN(n > 4 ? 0 : n + 1)}>
          {n > 4 ? 'Begin again' : n < 1 ? 'Find the list' : n < 4 ? 'Light a candle' : 'Open the nursery'}
        </Button>
      </div>
    </div>
  )
}

/** Only the next step, for when the screen should be quiet. */
export function OnlyTheNext() {
  return (
    <div className="dark relative isolate min-h-64 overflow-hidden bg-background p-6 text-foreground">
      <div className="absolute inset-0 -z-10">
        <TracksScene />
      </div>
      <ObjectiveTracker
        brief
        title="Night shift at the yard"
        steps={[
          { id: 'a', label: 'Sign in at the hut', done: true },
          { id: 'b', label: 'Couple wagon 14 to the grey engine', away: '60 m' },
          { id: 'c', label: 'Send it out on track three' },
        ]}
      />
    </div>
  )
}
