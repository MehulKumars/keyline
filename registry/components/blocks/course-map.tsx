'use client'

import { CheckIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { type ComponentProps, useState } from 'react'
import { cn } from '@/lib/cn'

export interface CourseTopic {
  id: string
  title: string
  href: string
  state: 'done' | 'current' | 'open' | 'locked'
  /** Ids of the topics that open this one. Only the direct ones. */
  needs?: string[]
  /** Such as "6 lessons". */
  length?: string
}

export interface CourseMapProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** In the order they should be read on a phone. */
  topics: CourseTopic[]
  label?: string
}

const ROW = 116
const CARD = 64

/** Topics in rows: each one stands below everything it needs. */
function place(topics: CourseTopic[]) {
  const byId = new Map(topics.map((t) => [t.id, t]))
  const rows = new Map<string, number>()
  const rowOf = (id: string, seen: string[] = []): number => {
    const known = rows.get(id)
    if (known !== undefined) return known
    // A circle in the data would never end.
    if (seen.includes(id)) return 0
    const needs = (byId.get(id)?.needs ?? []).filter((n) => byId.has(n))
    const row = needs.length ? 1 + Math.max(...needs.map((n) => rowOf(n, [...seen, id]))) : 0
    rows.set(id, row)
    return row
  }
  for (const t of topics) rowOf(t.id)
  const count = Math.max(0, ...rows.values()) + 1
  const at = new Map<string, { x: number; y: number }>()
  let widest = 1
  for (let row = 0; row < count; row++) {
    const here = topics.filter((t) => rows.get(t.id) === row)
    widest = Math.max(widest, here.length)
    const pull = (t: CourseTopic) => {
      const xs = (t.needs ?? []).flatMap((n) => at.get(n)?.x ?? [])
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0.5
    }
    // Stand under what you need, so that lines do not cross.
    here
      .map((t) => ({ t, pull: pull(t) }))
      .sort((a, b) => a.pull - b.pull)
      .forEach(({ t }, i) => {
        at.set(t.id, { x: (i + 0.5) / here.length, y: row * ROW })
      })
  }
  return { at, widest, height: (count - 1) * ROW + CARD }
}

const SAY = { done: 'Done', current: 'You are here', open: 'Open', locked: 'Closed' } as const

function Mark({ state }: { state: CourseTopic['state'] }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-5 shrink-0 place-items-center rounded-full border-2',
        state === 'done' && 'border-active bg-active text-active-foreground',
        state === 'current' && 'border-active',
        state === 'open' && 'border-border-strong',
        state === 'locked' && 'border-transparent text-muted-foreground',
      )}
    >
      {state === 'done' && <CheckIcon weight="bold" className="size-3" />}
      {state === 'current' && <span className="size-2 rounded-full bg-active" />}
      {state === 'locked' && <LockSimpleIcon className="size-4" />}
    </span>
  )
}

/** A course as a path. Point at a topic to see what it needs and what it opens. */
export function CourseMap({ topics, label = 'Course map', className, ...props }: CourseMapProps) {
  const [over, setOver] = useState<string | null>(null)
  const { at, widest, height } = place(topics)
  const title = (id: string) => topics.find((t) => t.id === id)?.title
  const missing = (t: CourseTopic) =>
    (t.needs ?? [])
      .filter((n) => topics.find((x) => x.id === n)?.state !== 'done')
      .flatMap((n) => title(n) ?? [])
  const near = (t: CourseTopic) =>
    over === null ||
    t.id === over ||
    t.needs?.includes(over) ||
    topics.find((x) => x.id === over)?.needs?.includes(t.id)
  const lines = topics.flatMap((t) =>
    (t.needs ?? []).flatMap((n) => {
      const from = at.get(n)
      const to = at.get(t.id)
      return from && to
        ? [{ key: `${n}-${t.id}`, n, t, from, to, done: topics.find((x) => x.id === n)?.state === 'done' }]
        : []
    }),
  )

  return (
    <nav data-slot="course-map" aria-label={label} className={cn('@container min-w-0', className)} {...props}>
      <ol className="@2xl:hidden">
        {topics.map((t, i) => (
          <li key={t.id} className="relative flex gap-3.5 pb-1">
            {i < topics.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-9 bottom-0 left-2.25 w-0.5',
                  t.state === 'done' ? 'bg-active' : 'bg-border',
                )}
              />
            )}
            <span className="pt-3">
              <Mark state={t.state} />
            </span>
            {t.state === 'locked' ? (
              <div className="min-w-0 py-2.5 text-muted-foreground">
                <p className="font-medium">{t.title}</p>
                <p className="text-sm">
                  {t.length && `${t.length}. `}Opens after {new Intl.ListFormat('en').format(missing(t))}
                </p>
              </div>
            ) : (
              <a
                href={t.href}
                aria-current={t.state === 'current' ? 'step' : undefined}
                className="-ml-2 min-w-0 flex-1 rounded-md px-2 py-2.5 transition-colors duration-quick hover:bg-accent"
              >
                <span className="block font-medium">{t.title}</span>
                <span className="block text-muted-foreground text-sm">
                  {t.state === 'current'
                    ? 'You are here'
                    : t.state === 'done'
                      ? 'Done'
                      : (t.length ?? 'Open')}
                </span>
              </a>
            )}
          </li>
        ))}
      </ol>

      <div className="relative @max-2xl:hidden" style={{ height }}>
        <svg
          aria-hidden
          viewBox={`0 0 1000 ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {lines.map(({ key, n, t, from, to, done }) => {
            const [x1, y1, x2, y2] = [from.x * 1000, from.y + CARD, to.x * 1000, to.y]
            const lit = over === n || over === t.id
            return (
              <path
                key={key}
                d={`M${x1} ${y1} C${x1} ${y1 + 32} ${x2} ${y2 - 32} ${x2} ${y2}`}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={2}
                strokeDasharray={done ? undefined : '5 5'}
                className={cn(
                  'transition-[stroke,opacity] duration-quick',
                  done || lit ? 'stroke-active' : 'stroke-border-strong',
                  over !== null && !lit && 'opacity-30',
                )}
              />
            )
          })}
        </svg>
        <ol>
          {topics.map((t) => {
            const spot = at.get(t.id)
            if (!spot) return null
            const box = cn(
              'flex h-full items-center gap-3 rounded-lg border bg-background px-3.5 text-left transition-[opacity,background-color] duration-quick',
              t.state === 'current' && 'border-active ring-1 ring-active',
              t.state === 'locked' && 'border-dashed text-muted-foreground',
              t.state !== 'locked' && 'hover:bg-accent',
              !near(t) && 'opacity-45',
            )
            const words = (
              <>
                <Mark state={t.state} />
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium text-sm leading-tight">{t.title}</span>
                  <span className="sr-only">
                    , {SAY[t.state]}
                    {t.state === 'locked' && ` until ${new Intl.ListFormat('en').format(missing(t))} is done`}
                  </span>
                  {t.length && <span className="block text-muted-foreground text-xs">{t.length}</span>}
                </span>
              </>
            )
            return (
              <li
                key={t.id}
                className="absolute -translate-x-1/2 px-2"
                style={{
                  left: `${spot.x * 100}%`,
                  top: spot.y,
                  height: CARD,
                  width: `min(${100 / widest}%, 15rem)`,
                }}
                onPointerEnter={() => setOver(t.id)}
                onPointerLeave={() => setOver(null)}
              >
                {t.state === 'locked' ? (
                  <span className={box}>{words}</span>
                ) : (
                  <a
                    href={t.href}
                    aria-current={t.state === 'current' ? 'step' : undefined}
                    onFocus={() => setOver(t.id)}
                    onBlur={() => setOver(null)}
                    className={box}
                  >
                    {words}
                  </a>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}
