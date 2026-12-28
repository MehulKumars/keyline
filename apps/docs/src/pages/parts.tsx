import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/cn'
import { type Kind, type PartLine, parts, search, shelves } from '../lib/catalog'
import { useTitle } from '../lib/hooks'
import { PartsColumn } from '../parts-index'

/** What you choose by looking comes first, with a picture. What you look up by name follows. */
const ORDER: Kind[] = ['page', 'block', 'ui', 'motion', 'background', 'illustration', 'hook', 'lib']
const PICTURED = new Set<Kind>(['page', 'block', 'background', 'illustration'])

function Picture({ part, large }: { part: PartLine; large: boolean }) {
  return (
    <Link to={`/parts/${part.name}`} className="group block rounded-lg outline-offset-4">
      <img
        src={`${import.meta.env.BASE_URL}pictures/${part.name}.webp`}
        alt=""
        width={960}
        height={600}
        loading="lazy"
        decoding="async"
        className="image-edge aspect-[8/5] w-full rounded-lg bg-muted object-cover object-top"
      />
      <span className="mt-3 block font-medium group-hover:text-brand-text">{part.title}</span>
      <span
        className={cn('mt-0.5 block text-pretty text-muted-foreground text-sm', large ? '' : 'line-clamp-2')}
      >
        {part.summary}
      </span>
    </Link>
  )
}

function Pictures({ parts, large = false }: { parts: PartLine[]; large?: boolean }) {
  return (
    <ul className={cn('grid gap-x-6 gap-y-10 sm:grid-cols-2', !large && 'xl:grid-cols-3')}>
      {parts.map((p) => (
        <li key={p.name}>
          <Picture part={p} large={large} />
        </li>
      ))}
    </ul>
  )
}

function Lines({ parts }: { parts: PartLine[] }) {
  return (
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
  )
}

/** What the search found: the ones with a picture first, then the ones you know by name. */
function Found({ query, found }: { query: string; found: PartLine[] }) {
  const pictured = found.filter((p) => PICTURED.has(p.kind))
  const named = found.filter((p) => !PICTURED.has(p.kind))
  if (!found.length)
    return (
      <p className="mt-10 text-muted-foreground">
        Nothing called “{query}”. Try what it does, such as “choose a date”.
      </p>
    )
  return (
    <div className="mt-10 grid gap-12">
      {pictured.length > 0 && <Pictures parts={pictured} />}
      {named.length > 0 && (
        <div className={pictured.length ? 'border-t pt-4' : undefined}>
          <Lines parts={named} />
        </div>
      )}
    </div>
  )
}

/** The search in the address. */
const asked = () => new URLSearchParams(location.search).get('q') ?? ''

/** The whole catalogue on one page. The search beside it filters the pictures too. */
export default function PartsPage() {
  useTitle('Parts')
  const { key } = useLocation()
  const [query, setQuery] = useState(asked)
  // Pressing Parts in the header while a search is on starts over.
  useEffect(() => setQuery(asked()), [key])
  // The address holds the search, so going back from a part finds it again.
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (query.trim()) params.set('q', query.trim())
    else params.delete('q')
    const to = params.size ? `?${params}` : ''
    if (to === location.search) return
    try {
      history.replaceState(history.state, '', location.pathname + to + location.hash)
    } catch {
      // Browsers limit how often this may run. The next letter writes it again.
    }
  }, [query])
  // From the home page you can arrive at one shelf.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [key])
  const settled = useDeferredValue(query.trim())
  const found = useMemo(() => (settled ? search(settled) : null), [settled])
  const sorted = [...shelves].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <PartsColumn query={query} onQuery={setQuery} />
      <main id="main" className="mx-auto w-full min-w-0 max-w-6xl px-4 pt-10 pb-28 sm:px-8 sm:pt-14">
        <h1 className="type-display text-4xl" aria-live="polite">
          {found ? `${found.length} of ${parts.length} parts` : `${parts.length} parts`}
        </h1>
        {/* On wide screens the search is in the column on the left. */}
        <InputGroup className="mt-5 lg:hidden">
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
            placeholder="Find by name or by what it does"
            aria-label="Find a part"
            autoComplete="off"
            spellCheck={false}
          />
        </InputGroup>
        {found ? (
          <Found query={settled} found={found} />
        ) : (
          <>
            <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {sorted.map((s) => (
                <a
                  key={s.kind}
                  href={`#${s.kind}`}
                  className="text-muted-foreground underline decoration-border-strong underline-offset-4 hover:text-foreground"
                >
                  {s.title} <span className="tabular-nums">{s.count}</span>
                </a>
              ))}
            </nav>
            {sorted.map((shelf) => (
              <section key={shelf.kind} id={shelf.kind} className="mt-20 scroll-mt-20 first-of-type:mt-14">
                <h2 className="type-display text-3xl">{shelf.title}</h2>
                {shelf.groups.map(({ group, parts }) => {
                  const named = shelf.groups.length > 1 && group !== shelf.title
                  return PICTURED.has(shelf.kind) ? (
                    <div key={group} className={named ? 'mt-10 first-of-type:mt-6' : 'mt-6'}>
                      {named && <h3 className="mb-4 font-semibold">{group}</h3>}
                      <Pictures parts={parts} large={shelf.kind === 'page'} />
                    </div>
                  ) : (
                    <div key={group} className="mt-6 border-t pt-4 md:grid md:grid-cols-[9rem_1fr] md:gap-6">
                      {named ? (
                        <h3 className="pb-2 text-muted-foreground text-sm md:pt-2">{group}</h3>
                      ) : (
                        <span />
                      )}
                      <Lines parts={parts} />
                    </div>
                  )
                })}
              </section>
            ))}
          </>
        )}
      </main>
    </div>
  )
}
