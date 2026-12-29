import { Guilloche } from '@/components/backgrounds/guilloche'

/** Move across it. The two layers turn against each other. */
export function GiftCard() {
  return (
    <div className="relative isolate grid aspect-[1.586] w-full max-w-md content-between overflow-clip rounded-2xl bg-brand p-6 text-brand-foreground shadow-md">
      <Guilloche seed={11} className="text-brand-foreground/45" />
      <p className="font-medium">Bookshop on the quay</p>
      <div>
        <p className="type-display text-5xl">40 euros</p>
        <p className="mt-2 font-mono text-sm">7QK4 M2XD 91</p>
      </div>
    </div>
  )
}

/** A certificate that means something needs a pattern nobody else has: use its number as the seed. */
export function Certificate() {
  return (
    <article className="relative isolate w-full max-w-2xl overflow-clip rounded-xl border border-border bg-card px-6 py-12 sm:px-12">
      <Guilloche seed={29} at="right" calm="left" tone="brand" />
      <div className="grid max-w-sm gap-4">
        <h2 className="type-display text-3xl">Forklift licence, class 2</h2>
        <p>
          Jonas Petrauskas passed the theory and the practical test on 11 April 2027. He may drive lifts up to
          3.5 tonnes on this site.
        </p>
        <p className="text-muted-foreground text-sm">Valid until April 2030, number 4417</p>
      </div>
    </article>
  )
}
