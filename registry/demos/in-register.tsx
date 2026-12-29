import { useState } from 'react'
import { InRegister } from '@/components/motion/in-register'
import { Button } from '@/components/ui/button'

/** Two loose colours find each other, then the black goes on top. */
export function PressDay() {
  const [sheet, setSheet] = useState(0)
  return (
    <section className="grid w-full max-w-2xl justify-items-start gap-6">
      <InRegister key={sheet} as="h2" className="type-display text-5xl sm:text-6xl">
        We print again on Monday
      </InRegister>
      <p className="max-w-[52ch] text-muted-foreground">
        The large press was out for eleven days while the inking rollers were changed. Orders from before the
        4th go first.
      </p>
      <Button variant="outline" onClick={() => setSheet(sheet + 1)}>
        Pull another sheet
      </Button>
    </section>
  )
}

/** A one-colour drawing works too, because only the text colour changes. */
export function PrintedMark() {
  const [sheet, setSheet] = useState(0)
  return (
    <div className="grid justify-items-center gap-6 rounded-2xl bg-sunken px-16 py-12">
      <InRegister key={sheet} duration={1100} className="text-8xl">
        <svg viewBox="0 0 120 120" className="size-40" role="img" aria-label="A lighthouse">
          <g fill="currentColor">
            <path d="M50 38h20l8 66H42Z" />
            <path d="M46 26h28v8H46ZM52 14h16v10H52ZM60 6l10 7H50Z" />
            <path d="M80 14l34-8v24L80 24ZM40 14L6 6v24l34-6Z" opacity="0.55" />
            <path d="M26 108h68v6H26Z" />
          </g>
        </svg>
      </InRegister>
      <Button variant="outline" onClick={() => setSheet(sheet + 1)}>
        Print it again
      </Button>
    </div>
  )
}
