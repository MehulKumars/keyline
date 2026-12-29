import { Halftone } from '@/components/backgrounds/halftone'
import { Button } from '@/components/ui/button'

/** Go over it with the mouse. The dots take more ink. */
export function RecordShop() {
  return (
    <section className="relative isolate w-full overflow-clip rounded-2xl bg-sunken px-6 py-20 sm:px-12">
      <Halftone seed={8} dot={15} calm="left" tone="brand" />
      <div className="grid max-w-sm justify-items-start gap-5">
        <h2 className="type-display text-4xl">Every record is played once before we sell it</h2>
        <p className="text-muted-foreground">
          From the first groove to the last, by a person in the back room. If it jumps, it says so on the
          sleeve.
        </p>
        <Button>See what came in this week</Button>
      </div>
    </section>
  )
}

/** Fine dots on a strong colour. Another seed puts the shade somewhere else. */
export function Sleeves() {
  return (
    <ul className="grid w-full gap-4 sm:grid-cols-3">
      {[
        { name: 'Low tide', seed: 2, dot: 9 },
        { name: 'Night bus', seed: 13, dot: 14 },
        { name: 'Salt road', seed: 27, dot: 22 },
      ].map((sleeve) => (
        <li key={sleeve.name} className="grid gap-2">
          <div className="relative isolate aspect-square overflow-clip rounded-md bg-brand">
            <Halftone seed={sleeve.seed} dot={sleeve.dot} className="text-brand-foreground" />
          </div>
          <span className="font-medium text-sm">{sleeve.name}</span>
        </li>
      ))}
    </ul>
  )
}
