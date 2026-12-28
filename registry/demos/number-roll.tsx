import { MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { NumberRoll } from '@/components/motion/number-roll'
import { Button } from '@/components/ui/button'

/** The person caused the change, so showing which way it went is worth it. */
export function OrderTotal() {
  const [boards, setBoards] = useState(4)
  return (
    <div className="panel flex w-full max-w-md flex-wrap items-end justify-between gap-4 p-5">
      <div>
        <p className="text-muted-foreground text-sm">Oak boards, 2.4 m</p>
        <p className="type-display text-3xl">
          <NumberRoll value={boards * 26.4} format={{ style: 'currency', currency: 'EUR' }} />
        </p>
      </div>
      <div className="flex items-center gap-1">
        <Button
          size="icon"
          variant="outline"
          aria-label="One board less"
          disabled={boards === 0}
          onClick={() => setBoards(boards - 1)}
        >
          <MinusIcon />
        </Button>
        <NumberRoll value={boards} className="min-w-8 justify-center font-medium" duration={320} />
        <Button
          size="icon"
          variant="outline"
          aria-label="One board more"
          onClick={() => setBoards(boards + 1)}
        >
          <PlusIcon />
        </Button>
      </div>
    </div>
  )
}

export function MonthlyOrYearly() {
  const [yearly, setYearly] = useState(false)
  return (
    <div className="grid justify-items-start gap-3">
      <p className="flex items-baseline gap-1.5">
        <NumberRoll
          value={yearly ? 1080 : 112}
          format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          className="type-display text-5xl"
        />
        <span className="text-muted-foreground">{yearly ? 'a year' : 'a month'}</span>
      </p>
      <Button variant="secondary" size="sm" onClick={() => setYearly(!yearly)}>
        {yearly ? 'Pay monthly' : 'Pay yearly'}
      </Button>
    </div>
  )
}
