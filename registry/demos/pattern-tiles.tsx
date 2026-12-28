import { type Pattern, PatternTiles } from '@/components/illustrations/pattern-tiles'

const notebooks: { name: string; pages: string; pattern: Pattern }[] = [
  { name: 'Roof of the boathouse', pages: '31 pages', pattern: 'shingles' },
  { name: 'Flat on Vine Street', pages: '18 pages', pattern: 'parquet' },
  { name: 'Willow course', pages: '9 pages', pattern: 'basket' },
  { name: 'Kitchen, second try', pages: '24 pages', pattern: 'quarters' },
  { name: 'Jumpers for the twins', pages: '12 pages', pattern: 'knit' },
  { name: 'Front yard', pages: '6 pages', pattern: 'paving' },
]

/** Every notebook keeps its pattern, so people find it before they read the name. */
export function Notebooks() {
  return (
    <ul className="grid w-full max-w-3xl grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
      {notebooks.map((n) => (
        <li key={n.name}>
          <div className="image-edge relative isolate aspect-4/3 overflow-clip rounded-lg">
            <PatternTiles pattern={n.pattern} />
          </div>
          <p className="mt-2.5 font-medium text-sm">{n.name}</p>
          <p className="text-muted-foreground text-sm">{n.pages}</p>
        </li>
      ))}
    </ul>
  )
}

/** One cover in the brand colour, larger, with the title on a field of its own. */
export function Booklet() {
  return (
    <article className="relative isolate flex aspect-3/4 w-full max-w-xs items-start overflow-clip rounded-lg p-5">
      <PatternTiles pattern="quarters" tone="brand" size={1.5} />
      <div className="w-full bg-background p-4">
        <h3 className="type-display text-2xl">Tiles of the old town</h3>
        <p className="mt-1 text-muted-foreground text-sm">A walk with 14 stops, about two hours</p>
      </div>
    </article>
  )
}

/** The same six in the soft tone. */
export function Soft() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-3 gap-3 sm:grid-cols-6">
      {notebooks.map((n) => (
        <div key={n.pattern} className="relative isolate aspect-square overflow-clip rounded-md">
          <PatternTiles pattern={n.pattern} tone="soft" size={0.75} />
        </div>
      ))}
    </div>
  )
}
