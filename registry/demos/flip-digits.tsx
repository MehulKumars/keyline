import { useState } from 'react'
import { FlipDigits } from '@/components/motion/flip-digits'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/use-now'

/** The coming Saturday at ten, wherever and whenever this is opened. */
function saturday(from: Date) {
  const day = new Date(from)
  day.setDate(day.getDate() + ((6 - day.getDay() + 7) % 7 || 7))
  day.setHours(10, 0, 0, 0)
  return day
}

/** A date people really wait for. The date itself stands there too, for everyone who plans with a calendar. */
export function SeedSwap() {
  const now = useNow(undefined, 0)
  const [opens, setOpens] = useState<Date>()
  if (now && !opens) setOpens(saturday(now))
  if (!opens) return <div className="min-h-64" />
  return (
    <div className="grid w-full max-w-md gap-5">
      <div className="grid gap-1">
        <h3 className="type-display text-3xl">Seed swap in the old tram shed</h3>
        <p className="text-muted-foreground">
          <time dateTime={opens.toISOString()}>
            {opens.toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, 10:00 to
            13:00
          </time>
          . Bring labelled seeds in paper bags.
        </p>
      </div>
      <FlipDigits to={opens}>
        <p className="text-xl">The doors are open until 13:00.</p>
      </FlipDigits>
    </div>
  )
}

/** The last seconds, and what is left when they are over. */
export function Bidding() {
  const [ends, setEnds] = useState(() => new Date(Date.now() + 40_000))
  const [over, setOver] = useState(false)
  return (
    <div className="panel grid w-full max-w-md gap-4 p-5">
      <div>
        <h3 className="font-semibold">Lot 31, plan chest with nine drawers</h3>
        <p className="text-muted-foreground text-sm">Highest bid €340, reserve met</p>
      </div>
      <FlipDigits to={ends} onZero={() => setOver(true)} className="text-3xl">
        <p className="font-medium text-base">Bidding is closed. The last bid was €340.</p>
      </FlipDigits>
      {over ? (
        <Button
          variant="outline"
          onClick={() => {
            setEnds(new Date(Date.now() + 40_000))
            setOver(false)
          }}
        >
          Show lot 32
        </Button>
      ) : (
        <Button>Bid €350</Button>
      )}
    </div>
  )
}
