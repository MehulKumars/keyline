'use client'

import { CaretDownIcon, DownloadSimpleIcon, GearIcon, KeyIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { FilterBar, type FilterValue, filterRows } from '@/components/blocks/filter-bar'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { downloadText, toCsv } from '@/lib/csv'

export interface AuditEntry {
  id: string
  /** ISO time. */
  at: string
  who: { name: string; kind?: 'person' | 'key' | 'system' }
  /** The kind of action, such as "member.role". Used by the filter. */
  action: string
  /** What they did, as the rest of a sentence that starts with their name: "made Priya an owner". */
  did: string
  changes?: { field: string; before?: string; after?: string }[]
  /** Where it came from: an address on the network, a city, a device. */
  from?: string
}

/** Entries by calendar day in the reader's time zone, in the order they came. */
export function groupByDay(entries: readonly AuditEntry[], timeZone?: string) {
  const format = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  const days = new Map<string, AuditEntry[]>()
  for (const entry of entries) {
    const day = format.format(new Date(entry.at))
    days.set(day, [...(days.get(day) ?? []), entry])
  }
  return [...days].map(([day, list]) => ({ day, entries: list }))
}

/** One line per entry, times in UTC. Cells that look like formulas are kept as text. */
export function auditCsv(entries: readonly AuditEntry[]) {
  return toCsv(
    ['Time (UTC)', 'Who', 'Action', 'What', 'Changes', 'From'],
    entries.map((e) => [
      e.at,
      e.who.name,
      e.action,
      e.did,
      (e.changes ?? [])
        .map((c) => `${c.field}: ${c.before ?? 'nothing'} to ${c.after ?? 'nothing'}`)
        .join('; '),
      e.from ?? '',
    ]),
    { safe: true },
  )
}

const NOTHING: FilterValue = { query: '', filters: {}, sort: 'new' }

export interface AuditLogProps {
  /** Newest first. */
  entries: AuditEntry[]
  /** Names for the kinds of action, in the order of the filter. */
  actions: { value: string; label: string }[]
  title?: string
  /** How long entries are kept, in words. */
  kept?: string
  timeZone?: string
  /** Replaces the file made here. Use it when older entries are only on the server. */
  onExport?: (filter: FilterValue) => void
  loading?: boolean
  defaultFilter?: FilterValue
  className?: string
}

/** Who did what, when and from where. It can be searched and exported, and never edited. */
export function AuditLog({
  entries,
  actions,
  title = 'Audit log',
  kept,
  timeZone,
  onExport,
  loading,
  defaultFilter = NOTHING,
  className,
}: AuditLogProps) {
  const [filter, setFilter] = useState(defaultFilter)
  const people = useMemo(
    () => [...new Set(entries.map((e) => e.who.name))].map((name) => ({ value: name, label: name })),
    [entries],
  )
  const shown = useMemo(
    () =>
      filterRows<AuditEntry>(entries, filter, {
        text: (e) =>
          [e.who.name, e.did, e.from, ...(e.changes ?? []).flatMap((c) => [c.before, c.after])].join(' '),
        field: (e, id) => (id === 'who' ? e.who.name : e.action),
        sort: {
          new: (a, b) => Date.parse(b.at) - Date.parse(a.at),
          old: (a, b) => Date.parse(a.at) - Date.parse(b.at),
        },
      }),
    [entries, filter],
  )
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })
  const dayName = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })

  return (
    <section
      data-slot="audit-log"
      aria-label={title}
      aria-busy={loading || undefined}
      className={cn('@container w-full min-w-0', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-4">
        <div className="grid gap-0.5">
          <h2 className="font-semibold text-lg">{title}</h2>
          {kept && <p className="text-muted-foreground text-sm">{kept}</p>}
        </div>
        <Button
          variant="outline"
          disabled={loading || !shown.length}
          onClick={() =>
            onExport ? onExport(filter) : downloadText('audit-log.csv', auditCsv(shown), 'text/csv')
          }
        >
          <DownloadSimpleIcon /> Export {shown.length} {shown.length === 1 ? 'entry' : 'entries'}
        </Button>
      </div>
      <FilterBar
        className="pb-5"
        fields={[
          { id: 'who', label: 'Who', options: people },
          { id: 'action', label: 'Action', options: actions },
        ]}
        sorts={[
          { value: 'new', label: 'Newest first' },
          { value: 'old', label: 'Oldest first' },
        ]}
        value={filter}
        onValueChange={setFilter}
        searchLabel="Search the log"
      />

      {loading ? (
        <ul className="divide-y divide-border border-y">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex items-center gap-4 py-3.5">
              <Skeleton shape="text" className="w-10" />
              <Skeleton shape="text" className="max-w-96" />
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <Empty className="border-y">
          <EmptyTitle>{entries.length ? 'Nothing matches' : 'Nothing has happened yet'}</EmptyTitle>
          <EmptyDescription>
            {entries.length
              ? 'No entry fits this search and these filters.'
              : 'Sign-ins, changes to people and changes to settings are written down here.'}
          </EmptyDescription>
          {entries.length > 0 && (
            <EmptyActions>
              <Button variant="secondary" onClick={() => setFilter(NOTHING)}>
                Show everything
              </Button>
            </EmptyActions>
          )}
        </Empty>
      ) : (
        <div className="grid gap-7">
          {groupByDay(shown, timeZone).map(({ day, entries: list }) => (
            <section key={day} aria-label={dayName.format(new Date(day))}>
              <h3 className="pb-2 font-semibold text-sm">{dayName.format(new Date(day))}</h3>
              <ul className="divide-y divide-border border-y">
                {list.map((entry) => (
                  <Entry key={entry.id} entry={entry} time={time.format(new Date(entry.at))} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  )
}

const row =
  'grid w-full grid-cols-[2.75rem_1.75rem_minmax(0,1fr)_0.875rem] items-start gap-x-3 py-3 text-left text-sm @2xl:grid-cols-[2.75rem_1.75rem_minmax(0,1fr)_10rem_0.875rem]'

function Entry({ entry, time }: { entry: AuditEntry; time: string }) {
  const { who, did, changes, from } = entry
  const Mark = who.kind === 'key' ? KeyIcon : GearIcon
  const cells = (
    <>
      <time dateTime={entry.at} className="pt-0.5 text-muted-foreground tabular-nums">
        {time}
      </time>
      {who.kind && who.kind !== 'person' ? (
        <span aria-hidden className="grid size-6 place-items-center text-muted-foreground">
          <Mark className="size-4.5" />
        </span>
      ) : (
        <Avatar name={who.name} size="xs" />
      )}
      <span className="wrap-break-word min-w-0 pt-0.5">
        <span className="font-medium">{who.name}</span> {did}
      </span>
      <span className="col-start-3 row-start-2 truncate text-muted-foreground @2xl:col-start-4 @2xl:row-start-1 @2xl:pt-0.5 @2xl:text-right">
        {from}
      </span>
    </>
  )
  if (!changes?.length) return <li className={row}>{cells}</li>
  return (
    <li>
      <Collapsible>
        <CollapsibleTrigger className={cn(row, 'group cursor-pointer rounded-sm')}>
          {cells}
          <CaretDownIcon
            aria-hidden
            weight="bold"
            className="col-start-4 row-start-1 mt-1.5 size-3 text-muted-foreground transition-[rotate] group-hover:text-foreground duration-base ease-out group-data-panel-open:rotate-180 motion-reduce:transition-none @2xl:col-start-5"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pb-4 pl-[calc(4.5rem+--spacing(6))]">
          <dl className="grid gap-2 text-sm">
            {changes.map((c) => (
              <div key={c.field} className="grid gap-x-6 @lg:grid-cols-[8rem_minmax(0,1fr)]">
                <dt className="text-muted-foreground">{c.field}</dt>
                <dd className="wrap-break-word">
                  {c.before && <del className="text-muted-foreground">{c.before}</del>} {c.after ?? 'Removed'}
                </dd>
              </div>
            ))}
          </dl>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}
