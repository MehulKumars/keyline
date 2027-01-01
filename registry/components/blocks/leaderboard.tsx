'use client'

import type { ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export interface LeaderboardEntry {
  id: string
  name: string
  score: number
  src?: string
  /** A team, a town or a class. */
  detail?: string
}

/** Highest first. Equal scores share a place, and the place after them is skipped: 1, 2, 2, 4. */
export function ranked<T extends { score: number }>(entries: readonly T[]): (T & { rank: number })[] {
  let rank = 0
  return [...entries]
    .sort((a, b) => b.score - a.score)
    .map((entry, i, all) => {
      if (entry.score !== all[i - 1]?.score) rank = i + 1
      return { ...entry, rank }
    })
}

export interface LeaderboardProps {
  title: string
  entries: LeaderboardEntry[]
  /** The id of the person who is looking. */
  you?: string
  /** How many places to show from the top. */
  top?: number
  /** Writes a score, such as "214 km". */
  format?: (score: number) => string
  periods?: { value: string; label: string }[]
  period?: string
  onPeriodChange?: (period: string) => void
  /** When it closes or was last counted. */
  note?: ReactNode
  empty?: ReactNode
  loading?: boolean
  className?: string
}

const plain = /* @__PURE__ */ new Intl.NumberFormat('en')

/** Places by score. Someone far down still sees their own place, and how far the next one is. */
export function Leaderboard({
  title,
  entries,
  you,
  top = 5,
  format = (n) => plain.format(n),
  periods,
  period,
  onPeriodChange,
  note,
  empty = 'Nobody has a score yet.',
  loading,
  className,
}: LeaderboardProps) {
  const all = ranked(entries)
  const best = all[0]?.score || 1
  const mine = all.findIndex((e) => e.id === you)
  const me = all[mine]
  const far = mine >= top
  // The neighbours give the place a meaning: who is just ahead, who is just behind.
  const nearFrom = Math.max(top, mine - 1)
  const near = far ? all.slice(nearFrom, mine + 2) : []
  const between = nearFrom - top
  const ahead = me && all.filter((e) => e.score > me.score).at(-1)
  const tied = me && all.filter((e) => e.score === me.score).length > 1

  const row = (e: LeaderboardEntry & { rank: number }) => {
    const isYou = e.id === you
    const shared = all.filter((o) => o.rank === e.rank).length > 1
    return (
      <li
        key={e.id}
        aria-current={isYou || undefined}
        className={cn(
          'grid grid-cols-[2.25rem_auto_minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-2.5 text-sm',
          isYou && 'rounded-md bg-brand-soft',
        )}
      >
        <span
          className={cn(
            'text-right tabular-nums',
            e.rank <= 3 ? 'type-display text-2xl' : 'text-base text-muted-foreground',
            isYou && 'text-brand-text',
          )}
        >
          <span className="sr-only">{shared ? 'Shared place ' : 'Place '}</span>
          {e.rank}
        </span>
        <Avatar name={e.name} src={e.src} size="sm" />
        <span className="grid min-w-0 gap-1.5">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className={cn('truncate', (isYou || e.rank <= 3) && 'font-semibold')}>{e.name}</span>
            {isYou && <span className="shrink-0 text-brand-text">You</span>}
            {e.detail && <span className="truncate text-muted-foreground max-sm:hidden">{e.detail}</span>}
          </span>
          <span aria-hidden className={cn('h-1 rounded-full', isYou ? 'bg-brand-soft-hover' : 'bg-muted')}>
            <span
              className={cn('block h-full rounded-full', isYou ? 'bg-active' : 'bg-border-strong')}
              style={{ width: `${Math.max(1, (e.score / best) * 100)}%` }}
            />
          </span>
        </span>
        <span className="min-w-18 text-right font-semibold tabular-nums">{format(e.score)}</span>
      </li>
    )
  }

  return (
    <section
      data-slot="leaderboard"
      aria-label={title}
      aria-busy={loading || undefined}
      className={cn('grid w-full gap-4', className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="grid gap-0.5">
          <h2 className="font-semibold text-lg">{title}</h2>
          {note && <p className="text-muted-foreground text-sm">{note}</p>}
        </div>
        {periods && (
          <ToggleGroup
            aria-label="Period"
            value={period ? [period] : []}
            onValueChange={([next]) => next && onPeriodChange?.(next)}
          >
            {periods.map((p) => (
              <ToggleGroupItem key={p.value} value={p.value}>
                {p.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </header>

      {loading ? (
        <div className="grid">
          {Array.from({ length: top }, (_, i) => (
            <div key={i} className="flex h-14 items-center gap-3 px-3">
              <Skeleton shape="text" className="w-6" />
              <Skeleton shape="circle" className="size-8" />
              <Skeleton shape="text" className="max-w-56" />
              <Skeleton shape="text" className="ml-auto w-14" />
            </div>
          ))}
        </div>
      ) : all.length === 0 ? (
        <p className="border-y py-10 text-center text-muted-foreground text-sm">{empty}</p>
      ) : (
        <div className="sm:-mx-3">
          <ol>{all.slice(0, top).map(row)}</ol>
          {far && (
            <>
              <p className="my-1.5 border-y sm:mx-3 border-dashed py-1.5 text-center text-muted-foreground text-xs tabular-nums">
                {between > 0 ? `${between} ${between === 1 ? 'person' : 'people'} in between` : 'Then you'}
              </p>
              <ol>{near.map(row)}</ol>
            </>
          )}
        </div>
      )}

      {!loading && me && (
        <p className="text-sm">
          {me.rank === 1 ? (
            tied ? (
              'You share first place.'
            ) : (
              'You are in first place.'
            )
          ) : (
            <>
              <span className="font-semibold tabular-nums">
                {ahead && format(Math.round((ahead.score - me.score) * 100) / 100)}
              </span>{' '}
              behind {ahead?.name}, in place {ahead?.rank}.
            </>
          )}
        </p>
      )}
    </section>
  )
}
