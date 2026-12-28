import { Contours } from '@/components/backgrounds/contours'
import { Button } from '@/components/ui/button'

export function RouteHeader() {
  return (
    <section className="relative isolate overflow-clip rounded-2xl bg-sunken px-6 py-20 sm:px-12">
      <Contours seed={11} calm="left" />
      <div className="grid max-w-md justify-items-start gap-5">
        <h2 className="type-display text-4xl">Four days on the high path</h2>
        <p className="text-muted-foreground">
          58 km from the lake to the pass, with a hut at the end of every day. Snow stays above 2,100 m until
          the middle of June.
        </p>
        <Button>Check the huts</Button>
      </div>
    </section>
  )
}

/** Another seed is another place. Brand tone is for a small area that may be seen. */
export function Places() {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {[
        { name: 'North ridge', seed: 3, density: 22 },
        { name: 'Lake shore', seed: 21, density: 9 },
        { name: 'Old quarry', seed: 40, density: 15 },
      ].map((p) => (
        <li key={p.name} className="grid gap-2">
          <div className="relative isolate h-40 overflow-clip rounded-xl bg-brand-soft">
            <Contours seed={p.seed} density={p.density} tone="brand" />
          </div>
          <span className="font-medium text-sm">{p.name}</span>
        </li>
      ))}
    </ul>
  )
}
