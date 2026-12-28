'use client'

import {
  CaretLeftIcon,
  ClockCounterClockwiseIcon,
  FadersHorizontalIcon,
  MagnifyingGlassIcon,
  XIcon,
} from '@phosphor-icons/react'
import { type ReactNode, useDeferredValue, useId, useState } from 'react'
import { type PhoneFrameRef, PhoneStage } from '@/components/blocks/phone-stage'
import { NoResultsArt } from '@/components/illustrations/no-results'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export interface Film {
  id: string
  title: string
  by: string
  minutes: number
  /** Where it is shown and when, in the order of the evening. */
  shows: { cinema: string; time: string; subtitles?: boolean }[]
  poster: ReactNode
}

function Poster({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 60 84" aria-hidden className="size-full">
      <rect width="60" height="84" className={tone} />
      {children}
    </svg>
  )
}

/** Everything on the screen. The films are invented. */
export const searchContent = {
  place: 'Tonight in Ghent',
  recent: ['Lantern', 'Marta Oyelaran', 'Studio Kaai'],
  cinemas: ['Studio Kaai', 'Scala', 'Zaal Noord'],
  films: [
    {
      id: 'lantern',
      title: 'The Lantern Keeper',
      by: 'Marta Oyelaran',
      minutes: 104,
      shows: [
        { cinema: 'Studio Kaai', time: '18:15', subtitles: true },
        { cinema: 'Scala', time: '19:30' },
        { cinema: 'Studio Kaai', time: '21:10', subtitles: true },
      ],
      poster: (
        <Poster tone="fill-info-soft">
          <circle cx="38" cy="26" r="13" className="fill-warning" />
          <path d="M0 60h60v24H0Z" className="fill-foreground" />
          <path d="M14 60 18 26h8l4 34Zm2-38h12v5H16Z" className="fill-foreground" />
        </Poster>
      ),
    },
    {
      id: 'salt',
      title: 'Salt Road',
      by: 'Ilir Dema',
      minutes: 91,
      shows: [
        { cinema: 'Zaal Noord', time: '17:45', subtitles: true },
        { cinema: 'Zaal Noord', time: '20:00', subtitles: true },
      ],
      poster: (
        <Poster tone="fill-warning-soft">
          <path d="M24 84 29 40h3l14 44Z" className="fill-foreground" />
          <path d="M0 40h60" className="stroke-foreground" strokeWidth="1.5" />
          <circle cx="30" cy="40" r="11" className="fill-destructive" />
          <path d="M0 41h60v6H0Z" className="fill-warning-soft" />
        </Poster>
      ),
    },
    {
      id: 'swim',
      title: 'Everyone Can Swim',
      by: 'Saoirse Flynn',
      minutes: 118,
      shows: [
        { cinema: 'Scala', time: '17:00' },
        { cinema: 'Scala', time: '20:40' },
      ],
      poster: (
        <Poster tone="fill-brand">
          <g className="fill-none stroke-brand-foreground" strokeWidth="3" strokeLinecap="round">
            <path d="M4 50q7-7 14 0t14 0 14 0 14 0M4 62q7-7 14 0t14 0 14 0 14 0M4 74q7-7 14 0t14 0 14 0 14 0" />
          </g>
          <circle cx="36" cy="36" r="7" className="fill-brand-foreground" />
        </Poster>
      ),
    },
    {
      id: 'night',
      title: 'Night Shift at the Bakery',
      by: 'Marta Oyelaran',
      minutes: 87,
      shows: [{ cinema: 'Studio Kaai', time: '19:00', subtitles: true }],
      poster: (
        <Poster tone="fill-foreground">
          <path d="M12 52c0-16 36-16 36 0 6 2 4 12-2 12H14c-6 0-8-10-2-12Z" className="fill-warning" />
          <path
            d="m22 48 4 8m4-10 4 8m4-7 3 7"
            className="fill-none stroke-foreground"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Poster>
      ),
    },
    {
      id: 'ladder',
      title: 'A Ladder for Aunt Rosa',
      by: 'Tomás Beke',
      minutes: 96,
      shows: [
        { cinema: 'Scala', time: '18:50' },
        { cinema: 'Zaal Noord', time: '22:15' },
      ],
      poster: (
        <Poster tone="fill-success-soft">
          <path
            d="M20 84 27 12M40 84 35 12M25 26h11M24 38h13M23 50h15M22 62h17M21 74h18"
            className="fill-none stroke-success-text"
            strokeWidth="2.6"
          />
        </Poster>
      ),
    },
  ] as Film[],
}

type Content = typeof searchContent

interface Filters {
  cinema: string
  after: string
  subtitles: boolean
}
const open: Filters = { cinema: 'all', after: 'all', subtitles: false }

/** Films that match the words, with only the showings that pass the filters. */
function look(films: Film[], text: string, filters: Filters) {
  const want = text.trim().toLowerCase()
  return films.flatMap((film) => {
    const inFilm = `${film.title} ${film.by}`.toLowerCase().includes(want)
    const shows = film.shows.filter(
      (s) =>
        (inFilm || s.cinema.toLowerCase().includes(want)) &&
        (filters.cinema === 'all' || s.cinema === filters.cinema) &&
        (filters.after === 'all' || s.time >= filters.after) &&
        (!filters.subtitles || s.subtitles),
    )
    return shows.length ? [{ ...film, shows }] : []
  })
}

/** The part that matches is heavier, so it is clear why a line is here. */
function Match({ text, want }: { text: string; want: string }) {
  const at = want ? text.toLowerCase().indexOf(want.toLowerCase()) : -1
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-xs bg-brand-soft text-brand-text">{text.slice(at, at + want.length)}</mark>
      {text.slice(at + want.length)}
    </>
  )
}

const films = (n: number) => (n === 1 ? '1 film' : `${n} films`)

export interface PhoneSearchProps {
  content?: Content
  search?: string
  filters?: Partial<Filters>
  loading?: boolean
  onBack?: () => void
  onPick?: (film: Film, time: string) => void
  /** The box the drawer opens in. Leave it out to use the window. */
  frame?: PhoneFrameRef
  className?: string
}

/** Recent words first, results from the first letter, filters in a drawer. Fills its parent. */
export function PhoneSearch({
  content = searchContent,
  search = '',
  filters: startFilters,
  loading,
  onBack,
  onPick,
  frame,
  className,
}: PhoneSearchProps) {
  const [text, setText] = useState(search)
  const [recent, setRecent] = useState(content.recent)
  const [filters, setFilters] = useState<Filters>({ ...open, ...startFilters })
  const [draft, setDraft] = useState(filters)
  const [drawer, setDrawer] = useState(false)
  const subtitles = useId()

  const query = useDeferredValue(text).trim()
  const found = look(content.films, query, filters)
  const active = [
    filters.cinema !== 'all' && { key: 'cinema' as const, label: filters.cinema },
    filters.after !== 'all' && { key: 'after' as const, label: `From ${filters.after}` },
    filters.subtitles && { key: 'subtitles' as const, label: 'Subtitles' },
  ].filter((f) => f !== false)
  const without = (key: keyof Filters) => ({ ...filters, [key]: open[key] })
  // The filter that hides the most, so the way out can be named.
  const way = active
    .map((f) => ({ ...f, count: look(content.films, query, without(f.key)).length }))
    .sort((a, b) => b.count - a.count)[0]
  const all = look(content.films, query, open).length
  const remember = () => {
    if (query && found.length) setRecent((now) => [query, ...now.filter((r) => r !== query)].slice(0, 5))
  }
  const started = query !== '' || active.length > 0

  return (
    <div data-slot="phone-search" className={cn('flex h-full min-h-0 flex-col bg-background', className)}>
      <header className="shrink-0 border-b px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <form
          className="flex items-center gap-1"
          onSubmit={(event) => {
            event.preventDefault()
            remember()
          }}
        >
          <Button variant="ghost" size="icon" aria-label="Back" onClick={onBack}>
            <CaretLeftIcon />
          </Button>
          <InputGroup className="h-control-lg rounded-lg">
            <InputGroupAddon>
              <MagnifyingGlassIcon />
            </InputGroupAddon>
            <InputGroupInput
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Search films, people and cinemas"
              placeholder="Film, person or cinema"
              value={text}
              onValueChange={setText}
            />
            {text && (
              <InputGroupButton size="icon-sm" aria-label="Clear" onClick={() => setText('')}>
                <XIcon />
              </InputGroupButton>
            )}
          </InputGroup>
        </form>
        <div className="flex gap-2 overflow-x-auto px-1 pt-3 no-scrollbar">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setDraft(filters)
              setDrawer(true)
            }}
          >
            <FadersHorizontalIcon /> Filters
          </Button>
          {active.map((f) => (
            <Button
              key={f.key}
              variant="soft"
              size="sm"
              aria-label={`Remove the filter ${f.label}`}
              onClick={() => setFilters(without(f.key))}
            >
              {f.label} <XIcon weight="bold" />
            </Button>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {!started && recent.length > 0 && (
          <section aria-label="Recent" className="pb-7">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base">You looked for</h2>
              <Button
                variant="ghost"
                size="sm"
                className="-mr-2.5 text-muted-foreground"
                onClick={() => setRecent([])}
              >
                Clear
              </Button>
            </div>
            <ul>
              {recent.map((word) => (
                <li key={word} className="flex items-center">
                  {/* design-ok: a row of a list */}
                  <button
                    type="button"
                    className="flex min-h-12 min-w-0 flex-1 items-center gap-3 text-left"
                    onClick={() => setText(word)}
                  >
                    <ClockCounterClockwiseIcon
                      aria-hidden
                      className="size-5 shrink-0 text-muted-foreground"
                    />
                    <span className="truncate">{word}</span>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Forget ${word}`}
                    className="-mr-2.5 text-muted-foreground"
                    onClick={() => setRecent(recent.filter((r) => r !== word))}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {loading ? (
          <div aria-busy="true" className="grid gap-6">
            <span className="sr-only">Looking up tonight</span>
            {['a', 'b', 'c'].map((id) => (
              <div key={id} className="flex gap-4">
                <Skeleton className="h-28 w-20 rounded-md" />
                <Skeleton shape="text" lines={3} className="flex-1 pt-1" />
              </div>
            ))}
          </div>
        ) : found.length > 0 ? (
          <>
            {started ? (
              <p role="status" className="pb-4 text-muted-foreground text-sm">
                {films(found.length)} tonight
              </p>
            ) : (
              <h2 className="pb-4 font-semibold text-base">{content.place}</h2>
            )}
            <ul className="grid gap-6">
              {found.map((film) => (
                <li key={film.id} className="flex gap-4">
                  <span className="image-edge block h-28 w-20 shrink-0 overflow-hidden rounded-md">
                    {film.poster}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-base">
                      <Match text={film.title} want={query} />
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      <Match text={film.by} want={query} />, {film.minutes} min
                    </p>
                    <ul className="flex flex-wrap gap-2 pt-2.5">
                      {film.shows.map((s) => (
                        <li key={s.cinema + s.time}>
                          <Button
                            variant="secondary"
                            aria-label={`${film.title}, ${s.time}, ${s.cinema}`}
                            className="h-auto flex-col items-start gap-0 py-1.5"
                            onClick={() => {
                              remember()
                              onPick?.(film, s.time)
                            }}
                          >
                            <span className="font-semibold tabular-nums">{s.time}</span>
                            <span className="font-normal text-xs">
                              <Match text={s.cinema} want={query} />
                            </span>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Empty className="px-0 pt-10">
            <NoResultsArt className="mb-2 w-36" />
            <EmptyTitle as="h2" className="line-clamp-3">
              {all > 0 ? 'Not with these filters' : `Nothing called “${query}” tonight`}
            </EmptyTitle>
            <EmptyDescription>
              {all > 0
                ? `${films(all)} ${query ? `for “${query}” ` : ''}${all === 1 ? 'is' : 'are'} on tonight, but your filters leave ${all === 1 ? 'it' : 'them'} out.`
                : 'Check the spelling, or look for the director or the cinema.'}
            </EmptyDescription>
            <EmptyActions className="flex-col">
              {all > 0 ? (
                <>
                  {way && way.count > 0 && (
                    <Button size="lg" onClick={() => setFilters(without(way.key))}>
                      Remove “{way.label}”
                    </Button>
                  )}
                  {(active.length > 1 || !way?.count) && (
                    <Button size="lg" variant="ghost" onClick={() => setFilters(open)}>
                      Remove all filters
                    </Button>
                  )}
                </>
              ) : (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => {
                    setText('')
                    setFilters(open)
                  }}
                >
                  Show everything tonight
                </Button>
              )}
            </EmptyActions>
          </Empty>
        )}
      </div>

      <Drawer open={drawer} onOpenChange={setDrawer}>
        <DrawerContent container={frame} className="max-h-[calc(100%-2rem)]">
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
          </DrawerHeader>
          <DrawerBody className="grid content-start gap-6 pb-2">
            <div className="grid gap-2">
              <h3 className="font-medium text-sm">Cinema</h3>
              <ToggleGroup
                variant="plain"
                aria-label="Cinema"
                value={[draft.cinema]}
                onValueChange={([cinema]) => setDraft({ ...draft, cinema: cinema ?? 'all' })}
              >
                {['all', ...content.cinemas].map((c) => (
                  <ToggleGroupItem key={c} value={c}>
                    {c === 'all' ? 'Any' : c}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <div className="grid gap-2">
              <h3 className="font-medium text-sm">Starts from</h3>
              <ToggleGroup
                aria-label="Starts from"
                value={[draft.after]}
                onValueChange={([after]) => setDraft({ ...draft, after: after ?? 'all' })}
                className="w-full"
              >
                {['all', '18:00', '20:00', '21:00'].map((t) => (
                  <ToggleGroupItem key={t} value={t} className="tabular-nums">
                    {t === 'all' ? 'Any' : t}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <div className="flex min-h-control-lg items-center justify-between gap-4">
              <Label htmlFor={subtitles} className="text-base">
                With English subtitles
              </Label>
              <Switch
                id={subtitles}
                checked={draft.subtitles}
                onCheckedChange={(on) => setDraft({ ...draft, subtitles: on })}
              />
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button
              size="lg"
              onClick={() => {
                setFilters(draft)
                setDrawer(false)
              }}
            >
              Show {films(look(content.films, query, draft).length)}
            </Button>
            <Button variant="ghost" onClick={() => setDraft(open)}>
              Set all back
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

/** Before typing, while typing, and when the filters leave nothing. */
export function PhoneSearchScreens() {
  return (
    <PhoneStage
      screens={[
        { label: 'Before typing', render: (f) => <PhoneSearch frame={f} /> },
        { label: 'A few letters in', render: (f) => <PhoneSearch frame={f} search="la" /> },
        {
          label: 'The filters leave nothing',
          render: (f) => (
            <PhoneSearch frame={f} search="Marta" filters={{ cinema: 'Scala', after: '20:00' }} />
          ),
        },
      ]}
    />
  )
}
