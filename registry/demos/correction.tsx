import { useState } from 'react'
import { Correction } from '@/components/motion/correction'
import { Button } from '@/components/ui/button'

/** A changed date inside the sentence people have already read once. */
export function MovedDate() {
  const [round, setRound] = useState(0)
  return (
    <div className="panel grid w-full max-w-lg justify-items-start gap-4 p-5">
      <h3 className="font-semibold">Water will be off in your street</h3>
      <p className="max-w-[60ch]" key={round}>
        We replace the main pipe on <Correction from="Tuesday 4 March" to="Thursday 6 March" delay={250} />{' '}
        from 8 in the morning until about 1. Fill a few bottles the evening before.
      </p>
      <Button size="sm" variant="ghost" onClick={() => setRound(round + 1)}>
        Show the change again
      </Button>
    </div>
  )
}

/** A price that went down, large. */
export function LowerPrice() {
  return (
    <p className="type-display text-4xl">
      <Correction from="62 euros" to="48 euros" />
    </p>
  )
}
