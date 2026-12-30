import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useInBrowser } from '@/hooks/use-now'
import { cn } from '@/lib/cn'
import { type Kind, type PartLine, parts, search, shelves } from '../lib/catalog'
import { seen } from '../lib/chapters'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'
import { PartsColumn } from '../parts-index'

/** The same order as the front page. What you choose by looking has a picture, the rest has a name. */
const ORDER: Kind[] = ['ui', 'motion', 'block', 'page', 'background', 'illustration', 'hook', 'lib']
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

const sorted = [...shelves].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
const several = (shelf: (typeof sorted)[number]) => shelf.groups.length > 1
/** Every place the index can point at, in the order of the page. */
const PLACES = sorted.flatMap((s) => (several(s) ? s.groups.map((g) => g.id) : [s.kind]))

/** The shelf or group that is being read: the last one whose top has passed under the header. */
function useReading() {
  const [reading, setReading] = useState(PLACES[0])
  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      const left = document.documentElement.scrollHeight - innerHeight - scrollY
      // The last groups are too short to reach the top, so the line moves down to meet them.
      const line = 120 + Math.max(0, 1 - left / innerHeight) * (innerHeight - 120)
      setReading(
        PLACES.findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) <= line) ??
          PLACES[0],
      )
    }
    const ask = () => {
      frame ||= requestAnimationFrame(look)
    }
    look()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [])
  return reading
}

const jump =
  'pointer-coarse:py-1.5 text-muted-foreground underline decoration-border-strong underline-offset-4 hover:text-foreground'
const count = 'font-normal text-muted-foreground text-xs tabular-nums'

/** Shelves and groups with how many are in each. Marks the one on screen and keeps it in sight. */
function Shelves() {
  const reading = useReading()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const here = box.current?.querySelector<HTMLElement>('[aria-current]')
    const list = here?.closest<HTMLElement>('[data-list]')
    if (!here || !list) return
    const [top, bottom] = [here.offsetTop - 48, here.offsetTop + here.offsetHeight + 48]
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
  }, [reading])
  const link = (id: string, active: boolean) => ({
    href: `#${id}`,
    'data-part-link': true,
    'aria-current': active ? ('location' as const) : undefined,
    className: cn(
      'flex min-h-8 items-center justify-between gap-3 rounded-sm px-2 text-sm',
      active ? 'bg-brand-soft font-medium text-brand-text' : 'hover:bg-accent hover:text-foreground',
    ),
  })
  return (
    <div ref={box}>
      {sorted.map((shelf) => (
        <div key={shelf.kind} className="mt-5 first:mt-1">
          <a {...link(shelf.kind, !several(shelf) && reading === shelf.kind)}>
            <span className="font-semibold">{shelf.title}</span>
            <span className={count}>{shelf.count}</span>
          </a>
          {several(shelf) && (
            <ul className="text-muted-foreground">
              {shelf.groups.map((g) => (
                <li key={g.id}>
                  <a {...link(g.id, reading === g.id)}>
                    {g.group}
                    <span className={count}>{g.parts.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

/**
 * Every part, shelf by shelf. It never changes, so it is drawn once and only hidden during a search:
 * coming back to it costs nothing and the pictures are still there.
 */
const Whole = memo(function Whole() {
  return (
    <>
      <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm lg:hidden">
        {sorted.map((s) => (
          <a key={s.kind} href={`#${s.kind}`} className={jump}>
            {s.title} <span className="tabular-nums">{s.count}</span>
          </a>
        ))}
      </nav>
      {sorted.map((shelf) => (
        <section key={shelf.kind} id={shelf.kind} className="mt-20 scroll-mt-20 first-of-type:mt-14">
          <h2 className="type-display flex items-baseline gap-3 text-3xl">
            {shelf.title}
            <span className="font-normal font-sans text-base text-muted-foreground tabular-nums">
              {shelf.count}
            </span>
          </h2>
          {several(shelf) && (
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm lg:hidden">
              {shelf.groups.map((g) => (
                <li key={g.id}>
                  <a href={`#${g.id}`} className={jump}>
                    {g.group} <span className="tabular-nums">{g.parts.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {shelf.groups.map(({ group, id, parts }) => {
            const named = several(shelf)
            return PICTURED.has(shelf.kind) ? (
              <div
                key={id}
                id={id}
                className={cn('scroll-mt-20', named ? 'mt-12 first-of-type:mt-7' : 'mt-6')}
              >
                {named && (
                  <h3 className="mb-4 flex items-baseline gap-2 font-semibold">
                    {group}
                    <span className="font-normal text-muted-foreground tabular-nums">{parts.length}</span>
                  </h3>
                )}
                <Pictures parts={parts} large={shelf.kind === 'page'} />
              </div>
            ) : (
              <div
                key={id}
                id={id}
                className="mt-6 scroll-mt-20 border-t pt-4 md:grid md:grid-cols-[9rem_1fr] md:gap-6"
              >
                {named ? (
                  <h3 className="flex items-baseline gap-2 self-start pb-2 font-semibold text-sm md:sticky md:top-20 md:pt-2">
                    {group}
                    <span className="font-normal text-muted-foreground tabular-nums">{parts.length}</span>
                  </h3>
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
  )
})

/** The search in the address. */
const asked = () => new URLSearchParams(location.search).get('q') ?? ''

/** The whole catalogue on one page. The search beside it filters the pictures too. */
export default function PartsPage() {
  useTitle(titleFor.parts)
  const { key } = useLocation()
  const [at, setAt] = useState(key)
  const here = useInBrowser()
  const [query, setQuery] = useState(() => (here ? asked() : ''))
  // Pressing Parts in the header while a search is on starts over.
  if (at !== key) {
    setAt(key)
    setQuery(asked())
  }
  // The published page knows no search. Read it from the address before that is written again below.
  useEffect(() => {
    if (!here) setQuery(asked())
  }, [])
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
  // Drawing the results may wait for a pause in typing. Going back to the whole list may not.
  const later = useDeferredValue(query.trim())
  const settled = query.trim() && later
  const found = useMemo(() => (settled ? search(settled) : null), [settled])
  // The best match is at the top, wherever you were when you began to type.
  const shown = useRef(settled)
  useEffect(() => {
    if (shown.current === settled) return
    shown.current = settled
    scrollTo(0, 0)
  }, [settled])
  // From the home page you can arrive at one shelf.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [key])
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <PartsColumn query={query} onQuery={setQuery}>
        <Shelves />
      </PartsColumn>
      <main id="main" className="mx-auto w-full min-w-0 max-w-6xl px-4 pt-10 pb-28 sm:px-8 sm:pt-14">
        <h1 className="type-display text-4xl" aria-live="polite">
          {found ? `${found.length} of ${parts.length} parts` : `${seen.length} parts and what they need`}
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
        {found && <Found query={settled} found={found} />}
        <div hidden={found !== null}>
          <Whole />
        </div>
      </main>
    </div>
  )
}
