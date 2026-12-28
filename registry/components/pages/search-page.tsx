'use client'

import {
  ChatCircleTextIcon,
  FileTextIcon,
  MagnifyingGlassIcon,
  SailboatIcon,
  UsersIcon,
  WarehouseIcon,
  WrenchIcon,
} from '@phosphor-icons/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { AppShell } from '@/components/blocks/app-shell'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export interface SearchResult {
  id: string
  kind: string
  title: string
  /** The words around the hit: a line of a message, a paragraph of a file. */
  text: string
  /** Where it lives: a boat, a folder, a person. */
  where: string
  when: string
  /** Days ago, for the time filter. */
  age: number
  href: string
  /** For kinds that have one, such as jobs. */
  status?: { word: string; tone: 'neutral' | 'info' | 'warning' | 'success' }
}

const wordsOf = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean)
const literal = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Cuts a text into pieces, so the ones that were searched for can be marked. */
export function hits(text: string, query: string) {
  const words = wordsOf(query)
  if (!words.length) return [{ text, hit: false }]
  // Longer words first, or "mast" would cut "masthead" short.
  const pattern = words
    .sort((a, b) => b.length - a.length)
    .map(literal)
    .join('|')
  return text
    .split(new RegExp(`(${pattern})`, 'gi'))
    .map((part, i) => ({ text: part, hit: i % 2 === 1 }))
    .filter((part) => part.text)
}

/** Results that hold every word. A hit in the title counts more, then the newest comes first. */
export function searchResults(all: readonly SearchResult[], query: string) {
  const words = wordsOf(query)
  if (!words.length) return []
  const inTitle = (r: SearchResult) => words.filter((w) => r.title.toLowerCase().includes(w)).length
  return all
    .filter((r) => {
      const text = `${r.title} ${r.text} ${r.where}`.toLowerCase()
      return words.every((w) => text.includes(w))
    })
    .sort((a, b) => inTitle(b) - inTitle(a) || a.age - b.age)
}

/** The known word closest to a misspelt one, or nothing when all are far off. */
export function nearest(word: string, known: readonly string[]) {
  const far = (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) {
      const next = [i]
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(
          (row[j] as number) + 1,
          (next[j - 1] as number) + 1,
          (row[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
        )
      row = next
    }
    return row[b.length] as number
  }
  const best = known
    .map((k) => ({ k, d: far(word.toLowerCase(), k.toLowerCase()) }))
    .sort((a, b) => a.d - b.d)[0]
  return best && best.d > 0 && best.d <= Math.max(1, Math.floor(word.length / 3)) ? best.k : undefined
}

/** Everything the page shows. Replace this object, the layout stays. */
export const searchContent = {
  product: 'Slipway',
  team: 'Tidewater Boatyard',
  kinds: [
    { id: 'job', label: 'Jobs', icon: WrenchIcon },
    { id: 'boat', label: 'Boats', icon: SailboatIcon },
    { id: 'note', label: 'Messages', icon: ChatCircleTextIcon },
    { id: 'file', label: 'Files', icon: FileTextIcon },
    { id: 'person', label: 'People', icon: UsersIcon },
  ],
  recent: ['mast step', 'Curlew survey', 'varnish'],
  results: [
    {
      id: 'j1',
      kind: 'job',
      title: 'Replace mast step',
      text: 'Oak is soft around both bolts. Cut back to sound wood, scarf in a new step, refit the mast.',
      where: 'Curlew',
      when: 'Due Friday',
      age: 1,
      href: '#job-412',
      status: { word: 'In work', tone: 'info' },
    },
    {
      id: 'j2',
      kind: 'job',
      title: 'Varnish the mast, six coats',
      text: 'Four coats are on. Too damp on Tuesday, so the fifth waits for the shed.',
      where: 'Merganser',
      when: 'Due 22 January',
      age: 3,
      href: '#job-398',
      status: { word: 'Waiting', tone: 'warning' },
    },
    {
      id: 'j3',
      kind: 'job',
      title: 'New spreader lights',
      text: 'Run the cable inside the mast, with a drip loop at the deck.',
      where: 'Sanderling',
      when: 'Done 4 January',
      age: 10,
      href: '#job-377',
      status: { word: 'Done', tone: 'success' },
    },
    {
      id: 'j4',
      kind: 'job',
      title: 'Lift the mast out for winter',
      text: 'Crane is booked with two others. Label every shroud before it comes down.',
      where: 'Redshank',
      when: 'Done in November',
      age: 48,
      href: '#job-341',
      status: { word: 'Done', tone: 'success' },
    },
    {
      id: 'n1',
      kind: 'note',
      title: 'Aled Pritchard',
      text: 'I had a look under the sole. The mast has been standing on wet oak for years, see the photos.',
      where: 'Curlew',
      when: 'Yesterday',
      age: 1,
      href: '#message-88',
    },
    {
      id: 'n2',
      kind: 'note',
      title: 'Marit Vik',
      text: 'Can we keep the old mast if we sleeve the bottom metre? It was my grandfather’s.',
      where: 'Merganser',
      when: '9 January',
      age: 5,
      href: '#message-81',
    },
    {
      id: 'b1',
      kind: 'boat',
      title: 'Curlew',
      text: 'Gaff cutter, 1928. Keel-stepped mast, 11.4 m. In the big shed until March.',
      where: 'Marit Vik',
      when: 'Here since October',
      age: 90,
      href: '#boat-curlew',
    },
    {
      id: 'b2',
      kind: 'boat',
      title: 'Merganser',
      text: 'Folkboat, 1961. Spruce mast, 11.2 m, varnished every third winter.',
      where: 'Jonas Reid',
      when: 'Here since November',
      age: 60,
      href: '#boat-merganser',
    },
    {
      id: 'f1',
      kind: 'file',
      title: 'Curlew survey, October.pdf',
      text: 'Page 7. Moisture at the mast step reads 28 percent, against 16 elsewhere on the keelson.',
      where: 'Curlew',
      when: '18 October',
      age: 88,
      href: '#file-survey',
    },
    {
      id: 'f2',
      kind: 'file',
      title: 'Spruce order.xlsx',
      text: 'Row 12. Sitka spruce for mast sleeve, 2.4 m, clear, two lengths.',
      where: 'Orders',
      when: '6 January',
      age: 8,
      href: '#file-spruce',
    },
    {
      id: 'p1',
      kind: 'person',
      title: 'Aled Pritchard',
      text: 'Shipwright. Masts, spars and rigging.',
      where: 'Big shed',
      when: 'Here today',
      age: 0,
      href: '#person-aled',
    },
  ] as SearchResult[],
}

const TIMES = [
  { value: 'any', label: 'Any time', days: Number.POSITIVE_INFINITY },
  { value: 'week', label: 'Last 7 days', days: 7 },
  { value: 'month', label: 'Last 30 days', days: 30 },
]

function Marked({ text, query }: { text: string; query: string }) {
  return hits(text, query).map((part, i) =>
    part.hit ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the pieces of one text have no other name
      <mark key={i} className="rounded-xs bg-brand-soft font-semibold text-brand-text">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  )
}

export interface SearchPageProps {
  content?: typeof searchContent
  defaultQuery?: string
  state?: 'ready' | 'loading' | 'error'
  onRetry?: () => void
  className?: string
}

/** Everything the workspace holds, found by its words. Slash goes to the field, arrows walk the results. */
export function SearchPage({
  content = searchContent,
  defaultQuery = 'mast',
  state = 'ready',
  onRetry,
  className,
}: SearchPageProps) {
  const [query, setQuery] = useState(defaultQuery)
  const [kind, setKind] = useState('all')
  const [time, setTime] = useState('any')
  const field = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const at = event.target as HTMLElement
      if (event.key !== '/' || at.closest('input, textarea, [contenteditable]')) return
      event.preventDefault()
      field.current?.focus()
      field.current?.select()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const days = TIMES.find((t) => t.value === time)?.days ?? Number.POSITIVE_INFINITY
  const typed = query.trim()
  const everywhere = searchResults(content.results, typed)
  const inTime = everywhere.filter((r) => r.age <= days)
  const found = inTime.filter((r) => kind === 'all' || r.kind === kind)
  const groups = content.kinds
    .map((k) => ({ ...k, results: found.filter((r) => r.kind === k.id) }))
    .filter((k) => k.results.length)
  const known = [
    ...new Set(
      content.results.flatMap((r) => `${r.title} ${r.text}`.toLowerCase().match(/\p{L}{4,}/gu) ?? []),
    ),
  ]
  const guess =
    typed && !everywhere.length
      ? typed
          .split(/\s+/)
          .map((w) => (known.includes(w.toLowerCase()) ? w : (nearest(w, known) ?? w)))
          .join(' ')
      : typed
  const narrowed = kind !== 'all' || time !== 'any'
  const search = (next: string) => {
    setQuery(next)
    setKind('all')
    setTime('any')
    field.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const links = [...(list.current?.querySelectorAll<HTMLElement>('[data-result]') ?? [])]
    const at = links.indexOf(event.target as HTMLElement)
    const inField = event.target === field.current
    if (inField && event.key === 'Escape' && query) {
      event.preventDefault()
      return setQuery('')
    }
    if (inField && event.key === 'Enter') return links[0]?.click()
    if (!inField && at < 0) return
    const next =
      event.key === 'ArrowDown'
        ? links[at + 1]
        : event.key === 'ArrowUp'
          ? (links[at - 1] ?? field.current)
          : null
    if (!next || (inField && event.key === 'ArrowUp')) return
    event.preventDefault()
    next.focus()
  }

  const kinds = [{ id: 'all', label: 'Everything', icon: MagnifyingGlassIcon }, ...content.kinds]
  const countOf = (id: string) => (id === 'all' ? inTime.length : inTime.filter((r) => r.kind === id).length)
  const ready = state === 'ready'

  return (
    <AppShell
      className={className}
      name={content.product}
      mark={<WarehouseIcon weight="bold" className="size-5 text-brand-text" />}
      current="search"
      onNavigate={() => {}}
      crumbs={[
        { label: content.team, href: '#team' },
        { label: 'Search', href: '#search' },
      ]}
      nav={[
        {
          items: [
            { id: 'search', label: 'Search', icon: <MagnifyingGlassIcon />, href: '#search' },
            ...content.kinds.map((k) => ({
              id: k.id,
              label: k.label,
              icon: <k.icon />,
              href: `#${k.id}`,
            })),
          ],
        },
      ]}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: listens to the arrow keys of the field and the results */}
      <div onKeyDown={onKeyDown} className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
        <h1 className="sr-only">Search {content.team}</h1>
        <InputGroup className="h-control-lg">
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput
            ref={field}
            type="search"
            aria-label={`Search ${content.team}`}
            placeholder="A boat, a job, a word from a message"
            autoComplete="off"
            value={query}
            onValueChange={setQuery}
            className="text-base"
          />
          {!query && (
            <InputGroupAddon className="max-md:hidden">
              <Kbd>/</Kbd>
            </InputGroupAddon>
          )}
        </InputGroup>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-3">
          <ul
            aria-label="Kinds of results"
            className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0"
          >
            {kinds.map((k) => {
              const n = countOf(k.id)
              const on = kind === k.id
              // A kind without results is not a choice, except when it is the one that is on.
              if (typed && ready && !n && !on && k.id !== 'all') return null
              return (
                <li key={k.id}>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-pressed={on}
                    onClick={() => setKind(k.id)}
                    className={cn(
                      'text-muted-foreground hover:text-foreground',
                      on && 'bg-secondary text-foreground hover:bg-secondary',
                    )}
                  >
                    {k.label}
                    {typed && ready && <span className="font-normal tabular-nums">{n}</span>}
                  </Button>
                </li>
              )
            })}
          </ul>
          <Select items={TIMES} value={time} onValueChange={(v) => v && setTime(v)}>
            <SelectTrigger aria-label="When" className="h-control-sm w-36" />
            <SelectContent>
              {TIMES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div ref={list} aria-busy={state === 'loading' || undefined} className="min-w-0 pt-7">
          <p role="status" className="sr-only">
            {ready && typed && `${found.length} ${found.length === 1 ? 'result' : 'results'} for ${typed}`}
          </p>
          {state === 'error' && (
            <Alert variant="destructive" role="alert">
              <AlertTitle>Search is not answering</AlertTitle>
              <AlertDescription>Boats, jobs and files still open from the menu on the left.</AlertDescription>
              <AlertActions>
                <Button size="sm" variant="outline" onClick={onRetry}>
                  Search again
                </Button>
              </AlertActions>
            </Alert>
          )}
          {state === 'loading' && (
            <div className="grid gap-8">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} shape="text" lines={3} className="max-w-xl" />
              ))}
            </div>
          )}
          {ready && !typed && (
            <section aria-label="Recent searches">
              <h2 className="pb-2 font-semibold text-sm">You searched for</h2>
              <ul className="grid justify-items-start gap-1">
                {content.recent.map((r) => (
                  <li key={r}>
                    <Button variant="link" className="min-h-9" onClick={() => search(r)}>
                      {r}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {ready && typed && !found.length && (
            <Empty className="items-start px-0 py-4 text-left">
              <EmptyTitle as="h2">
                Nothing {narrowed && everywhere.length ? 'here ' : ''}for “{typed}”
              </EmptyTitle>
              <EmptyDescription>
                {everywhere.length
                  ? `There ${everywhere.length === 1 ? 'is 1 result' : `are ${everywhere.length} results`} without the filters.`
                  : guess !== typed
                    ? 'No boat, job, message or file has this word. There is one close to it.'
                    : 'No boat, job, message or file has all of these words. Try one word less, or the name of the boat.'}
              </EmptyDescription>
              <EmptyActions>
                {everywhere.length ? (
                  <Button size="sm" onClick={() => search(typed)}>
                    Search everything
                  </Button>
                ) : guess !== typed ? (
                  <Button size="sm" onClick={() => search(guess)}>
                    Search for “{guess}”
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => search('')}>
                    Clear search
                  </Button>
                )}
              </EmptyActions>
            </Empty>
          )}
          {ready && (
            <div className="grid gap-9">
              {groups.map((group) => {
                const shown = kind === 'all' ? group.results.slice(0, 3) : group.results
                const Icon = group.icon
                return (
                  <section key={group.id} aria-labelledby={`found-${group.id}`}>
                    <div className="flex min-h-9 items-center justify-between gap-3 border-b pb-1">
                      <h2 id={`found-${group.id}`} className="flex items-center gap-2 font-semibold text-sm">
                        <Icon aria-hidden className="size-4 text-muted-foreground" />
                        {group.label}
                      </h2>
                      {shown.length < group.results.length && (
                        <Button size="sm" variant="ghost" onClick={() => setKind(group.id)}>
                          All {group.results.length}
                        </Button>
                      )}
                    </div>
                    <ul className="-mx-3 pt-1">
                      {shown.map((r) => (
                        <li key={r.id}>
                          <a
                            data-result
                            href={r.href}
                            className="flex gap-3 rounded-md px-3 py-3 text-sm hover:bg-muted focus-visible:bg-muted"
                          >
                            {(group.id === 'person' || group.id === 'note') && (
                              <Avatar name={r.title} size="sm" />
                            )}
                            <span className="grid min-w-0 flex-1 gap-1">
                              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                <span className="wrap-break-word min-w-0 font-semibold">
                                  <Marked text={r.title} query={typed} />
                                </span>
                                {r.status && <Badge variant={r.status.tone}>{r.status.word}</Badge>}
                              </span>
                              <span
                                className={cn(
                                  'line-clamp-2 max-w-[68ch]',
                                  group.id !== 'note' && 'text-muted-foreground',
                                )}
                              >
                                <Marked text={r.text} query={typed} />
                              </span>
                              <span className="text-muted-foreground text-xs">
                                <Marked text={r.where} query={typed} />,{' '}
                                {r.when.charAt(0).toLowerCase() + r.when.slice(1)}
                              </span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
