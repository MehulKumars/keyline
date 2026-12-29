import { useState } from 'react'
import { SlideConfirm } from '@/components/motion/slide-confirm'
import { Button } from '@/components/ui/button'

const wait = (ms: number) => new Promise((ready) => setTimeout(ready, ms))

/** Drag the handle, or give it focus and press Enter twice. */
export function PayRent() {
  const [round, setRound] = useState(0)
  return (
    <div className="panel grid w-full max-w-sm gap-4 p-5">
      <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-sm">
        <dt className="text-muted-foreground">To</dt>
        <dd>Ferry office, Horta</dd>
        <dt className="text-muted-foreground">For</dt>
        <dd>Two adults and one car, 9 May</dd>
        <dt className="font-medium">Total</dt>
        <dd className="font-medium tabular-nums">48.60 euros</dd>
      </dl>
      <SlideConfirm key={round} onConfirm={() => wait(1200)} done="Paid, 48.60 euros">
        Slide to pay 48.60 euros
      </SlideConfirm>
      <Button size="sm" variant="ghost" onClick={() => setRound(round + 1)}>
        Start again
      </Button>
    </div>
  )
}
