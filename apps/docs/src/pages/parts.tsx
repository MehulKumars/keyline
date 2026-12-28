import { Link } from 'react-router'
import { parts, shelves } from '../lib/catalog'
import { useTitle } from '../lib/hooks'
import { PartsColumn } from '../parts-index'

/** The whole catalogue on one page: names on the left, what each is on the right. */
export default function PartsPage() {
  useTitle('Parts')
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <PartsColumn />
      <main id="main" className="mx-auto w-full min-w-0 max-w-5xl px-4 pt-10 pb-28 sm:px-8 sm:pt-14">
        <h1 className="type-display text-4xl">{parts.length} parts</h1>
        {shelves.map((shelf) => (
          <section key={shelf.kind} className="mt-16 first-of-type:mt-10">
            <h2 className="type-display text-2xl">{shelf.title}</h2>
            {shelf.groups.map(({ group, parts }) => (
              <div key={group} className="mt-6 border-t pt-4 md:grid md:grid-cols-[9rem_1fr] md:gap-6">
                <h3 className="pb-2 text-muted-foreground text-sm md:pt-2">
                  {shelf.groups.length > 1 && group !== shelf.title ? group : ''}
                </h3>
                <ul>
                  {parts.map((p) => (
                    <li key={p.name}>
                      <Link
                        to={`/parts/${p.name}`}
                        className="-mx-3 grid gap-x-6 rounded-md px-3 py-2 hover:bg-accent sm:grid-cols-[11rem_1fr]"
                      >
                        <span className="font-medium">{p.title}</span>
                        <span className="text-muted-foreground text-sm">{p.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </main>
    </div>
  )
}
