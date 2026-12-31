'use client'

import { ArrowLeftIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { type DiffHunk, type DiffLine, DiffView } from '@/components/ui/diff-view'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useInBrowser, useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface Version {
  id: string
  at: Date
  author: string
  /** The whole text as it was then. */
  text: string
  /** Given by a person, for example "Sent to the printer". */
  name?: string
}

/** Over this many pairs of changed lines the middle is shown as removed and added, not matched line by line. */
const MAX_PAIRS = 4_000_000

/** The changed places between two texts, each with a few lines around it. For DiffView. */
export function diffText(before: string, after: string, around = 2): DiffHunk[] {
  const split = (text: string) => (text ? text.replace(/\n$/, '').split('\n') : [])
  const a = split(before)
  const b = split(after)
  let head = 0
  while (head < a.length && head < b.length && a[head] === b[head]) head++
  let tail = 0
  while (tail < Math.min(a.length, b.length) - head && a[a.length - 1 - tail] === b[b.length - 1 - tail])
    tail++
  const x = a.slice(head, a.length - tail)
  const y = b.slice(head, b.length - tail)

  const middle: DiffLine[] = []
  let i = 0
  let j = 0
  if (x.length * y.length <= MAX_PAIRS) {
    // How many lines the two rests still have in common, from every pair of places.
    const width = y.length + 1
    const common = new Uint32Array((x.length + 1) * width)
    for (let r = x.length - 1; r >= 0; r--) {
      for (let c = y.length - 1; c >= 0; c--) {
        common[r * width + c] =
          x[r] === y[c]
            ? (common[(r + 1) * width + c + 1] as number) + 1
            : Math.max(common[(r + 1) * width + c] as number, common[r * width + c + 1] as number)
      }
    }
    while (i < x.length && j < y.length) {
      if (x[i] === y[j]) {
        middle.push({ type: 'same', text: x[i++] as string })
        j++
      } else if ((common[(i + 1) * width + j] as number) >= (common[i * width + j + 1] as number)) {
        middle.push({ type: 'removed', text: x[i++] as string })
      } else middle.push({ type: 'added', text: y[j++] as string })
    }
  }
  while (i < x.length) middle.push({ type: 'removed', text: x[i++] as string })
  while (j < y.length) middle.push({ type: 'added', text: y[j++] as string })

  const same = (text: string): DiffLine => ({ type: 'same', text })
  const lines = [...a.slice(0, head).map(same), ...middle, ...a.slice(a.length - tail).map(same)]
  const near = new Uint8Array(lines.length)
  lines.forEach((line, n) => {
    if (line.type !== 'same') near.fill(1, Math.max(0, n - around), n + around + 1)
  })

  const hunks: DiffHunk[] = []
  let left = 1
  let right = 1
  lines.forEach((line, n) => {
    if (near[n]) {
      if (!near[n - 1]) hunks.push({ id: `${left}-${right}`, oldStart: left, newStart: right, lines: [] })
      hunks.at(-1)?.lines.push(line)
    }
    if (line.type !== 'added') left++
    if (line.type !== 'removed') right++
  })
  return hunks
}

const TIME = /* @__PURE__ */ new Intl.DateTimeFormat('en', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** Without `now` nobody knows the reader's zone yet, so it is the date in the one that is the same for all. */
function day(at: Date, now?: Date) {
  if (!now)
    return new Intl.DateTimeFormat('en', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(at)
  if (dayKey(at) === dayKey(now)) return 'Today'
  if (dayKey(at) === dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)))
    return 'Yesterday'
  const year = at.getFullYear() === now.getFullYear() ? undefined : 'numeric'
  return new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', year }).format(at)
}

export interface VersionHistoryProps {
  /** Newest first. The first one is what everybody sees now. */
  versions: Version[]
  /** Should save the old text as a new version, so that nothing is lost. */
  onRestore?: (version: Version) => void | Promise<void>
  /** The moment "now" for the days. The reader's own clock without it. */
  now?: Date
  loading?: boolean
  empty?: ReactNode
  className?: string
}

/** Every saved version by day. Pick one to see what it changed, or compare it with any other. */
export function VersionHistory({
  versions,
  onRestore,
  now: given,
  loading,
  empty = 'No versions yet. The first one is kept as soon as the text is saved.',
  className,
}: VersionHistoryProps) {
  const here = useInBrowser()
  const moment = useNow(given)
  const now = here ? moment : undefined
  const title = useId()
  const [picked, setPicked] = useState<string>()
  const [against, setAgainst] = useState<string>()
  /** On a phone the list and the changes take turns. */
  const [reading, setReading] = useState(false)
  const [state, setState] = useState<'idle' | 'restoring' | 'failed'>('idle')
  const list = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLButtonElement>(null)

  const at = Math.max(
    0,
    versions.findIndex((v) => v.id === picked),
  )
  const version = versions[at]
  const other = versions.find((v) => v.id === against && v.id !== version?.id) ?? versions[at + 1]
  // The older text is always "before", whichever way round they were chosen.
  const [older, newer] = version && other && other.at > version.at ? [version, other] : [other, version]
  const hunks = useMemo(
    () => (newer ? diffText(older?.text ?? '', newer.text) : []),
    [older?.text, newer?.text, newer],
  )

  const when = (v: Version) => (now ? `${day(v.at, now)}, ${TIME.format(v.at)}` : day(v.at))
  const label = (v: Version) => (v.name ? `${v.name}, ${when(v)}` : when(v))
  const brief = (v: Version) => (now ? TIME.format(v.at) : day(v.at))

  const days: { name: string; versions: Version[] }[] = []
  for (const v of versions) {
    const name = day(v.at, now)
    if (days.at(-1)?.name === name) days.at(-1)?.versions.push(v)
    else days.push({ name, versions: [v] })
  }

  const restore = async () => {
    if (!version || !onRestore) return
    setState('restoring')
    try {
      await onRestore(version)
      setState('idle')
      setPicked(undefined)
      setAgainst(undefined)
    } catch {
      setState('failed')
    }
  }

  if (!loading && !version) return <p className={cn('text-muted-foreground text-sm', className)}>{empty}</p>

  return (
    <div
      data-slot="version-history"
      aria-busy={loading || undefined}
      className={cn('@container w-full', className)}
    >
      <div className="grid @3xl:grid-cols-[15rem_minmax(0,1fr)] gap-x-8 gap-y-6">
        <div ref={list} className={cn('@3xl:grid content-start gap-5', reading ? 'hidden' : 'grid')}>
          {loading
            ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-11" />)
            : days.map((d) => (
                <section key={d.name} aria-label={d.name}>
                  <h3 className="px-3 pb-1.5 text-muted-foreground text-sm">{d.name}</h3>
                  <ul className="grid gap-0.5">
                    {d.versions.map((v) => (
                      <li key={v.id}>
                        <button
                          type="button"
                          aria-current={v.id === version?.id || undefined}
                          onClick={() => {
                            setPicked(v.id)
                            setAgainst(undefined)
                            setState('idle')
                            setReading(true)
                            requestAnimationFrame(() => {
                              // Hidden when both are side by side, and then focus stays in the list.
                              if (back.current?.offsetParent) back.current.focus()
                            })
                          }}
                          className="grid min-h-11 w-full cursor-pointer grid-cols-[1fr_auto] items-baseline gap-x-3 rounded-md px-3 py-2 text-left text-sm hover:bg-accent @3xl:aria-current:bg-brand-soft"
                        >
                          <span className="wrap-anywhere min-w-0 font-medium">{v.name ?? v.author}</span>
                          <time dateTime={v.at.toISOString()} className="text-muted-foreground tabular-nums">
                            {now && TIME.format(v.at)}
                          </time>
                          {(v.name || v === versions[0]) && (
                            <span className="col-span-2 text-muted-foreground">
                              {v.name && v.author}
                              {v.name && v === versions[0] && ', '}
                              {v === versions[0] && (v.name ? 'now' : 'Now')}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
        </div>

        <section
          aria-labelledby={title}
          className={cn('min-w-0 @3xl:grid content-start gap-4', reading ? 'grid' : 'hidden')}
        >
          {loading || !version ? (
            <Skeleton className="h-64" />
          ) : (
            <>
              <Button
                ref={back}
                variant="ghost"
                size="sm"
                className="-ml-2 @3xl:hidden justify-self-start"
                onClick={() => {
                  setReading(false)
                  requestAnimationFrame(() =>
                    list.current?.querySelector<HTMLElement>('[aria-current]')?.focus(),
                  )
                }}
              >
                <ArrowLeftIcon />
                All versions
              </Button>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <div className="min-w-0 flex-1 basis-48">
                  <h2 id={title} className="wrap-anywhere font-semibold">
                    {version.name ?? when(version)}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {version.name ? `${version.author}, ${when(version)}` : version.author}
                  </p>
                </div>
                {onRestore && at > 0 && (
                  <Button variant="outline" loading={state === 'restoring'} onClick={restore}>
                    Restore this version
                  </Button>
                )}
              </div>
              {state === 'failed' && (
                <p role="alert" className="text-destructive-text text-sm">
                  Not restored. The text is as it was, try again.
                </p>
              )}
              {versions.length > 1 && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                  <span id={`${title}-with`} className="text-muted-foreground">
                    Compared with
                  </span>
                  <Select
                    items={versions.map((v) => ({ value: v.id, label: label(v) }))}
                    value={other?.id ?? null}
                    onValueChange={(next) => setAgainst(next ?? undefined)}
                  >
                    <SelectTrigger
                      aria-labelledby={`${title}-with`}
                      placeholder="An empty page"
                      className="w-auto min-w-48 max-w-full"
                    />
                    <SelectContent>
                      {versions.map((v) => (
                        <SelectItem key={v.id} value={v.id} disabled={v.id === version.id}>
                          {label(v)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <DiffView
                hunks={hunks}
                filename={older && newer ? `${brief(older)} to ${brief(newer)}` : 'First version'}
              />
            </>
          )}
        </section>
      </div>
    </div>
  )
}
