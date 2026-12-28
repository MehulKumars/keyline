'use client'

import { CheckIcon, LockSimpleIcon, StarIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export interface GameLevel {
  id: string
  name: string
  /** One line about it. */
  line?: ReactNode
  done?: boolean
  /** Out of three. */
  stars?: number
  /** Best time or score, such as "2:14" or "14 moves". */
  best?: string
  /** Locked, and exactly what opens it: "Finish Canal Street". */
  needs?: string
  /** For the list. */
  picture?: ReactNode
}

export interface LevelSelectProps extends Omit<ComponentProps<'section'>, 'title' | 'onPlay'> {
  levels: GameLevel[]
  onPlay: (id: string) => void
  /** `path` winds down a phone screen. `list` has room for pictures and suits a few long levels. */
  layout?: 'path' | 'list'
  label?: string
  /** Goes to the level that is next, also when it is far down. */
  autoFocus?: boolean
}

/** Where the path runs, in three lanes. */
const LANES = [1, 2, 1, 0]
const ROW = 112
/** Room under the last level for the panel with three lines of text. */
const PANEL = 140

export function LevelStars({ stars, className }: { stars: number; className?: string }) {
  return (
    <span role="img" aria-label={`${stars} of 3 stars`} className={cn('inline-flex gap-0.5', className)}>
      {[1, 2, 3].map((n) => (
        <StarIcon
          key={n}
          weight="fill"
          className={cn('size-4!', n <= stars ? 'text-brand' : 'text-foreground/20')}
        />
      ))}
    </span>
  )
}

/** All levels: what is done and how well, which one is next, and what opens the locked ones. */
export function LevelSelect({
  levels,
  onPlay,
  layout = 'path',
  label = 'Levels',
  autoFocus,
  className,
  ...props
}: LevelSelectProps) {
  const found = levels.findIndex((l) => !l.done && !l.needs)
  const next = found < 0 ? 0 : found
  /** The bright part of the path ends at the next level, or at the last one done. */
  const reached = found < 0 ? levels.findLastIndex((l) => l.done) : found
  const [at, setAt] = useState(next)
  const spots = useRef<(HTMLElement | null)[]>([])
  const level = levels[at]
  const path = layout === 'path'

  // Only when it appears.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (autoFocus) spots.current[next]?.focus()
  }, [])

  const go = (to: number) => spots.current[Math.min(levels.length - 1, Math.max(0, to))]?.focus()
  const play = (i: number) => {
    const wanted = levels[i]
    if (wanted && !wanted.needs) onPlay(wanted.id)
  }
  useGamepad((button) => {
    if (button === 'up' || button === 'left') go(at - 1)
    else if (button === 'down' || button === 'right') go(at + 1)
    else if (button === 'confirm') play(at)
  })
  const key = (e: KeyboardEvent) => {
    const to = {
      ArrowUp: at - 1,
      ArrowLeft: at - 1,
      ArrowDown: at + 1,
      ArrowRight: at + 1,
      Home: 0,
      End: levels.length - 1,
    }[e.key]
    if (to === undefined) return
    e.preventDefault()
    go(to)
  }
  const spoken = (l: GameLevel, i: number) =>
    [
      `${i + 1}, ${l.name}`,
      l.needs ? `locked: ${l.needs}` : l.done ? 'done' : 'not done',
      l.stars !== undefined && `${l.stars} of 3 stars`,
      l.best && `best ${l.best}`,
    ]
      .filter(Boolean)
      .join(', ')

  const x = (i: number) => (((LANES[i % LANES.length] ?? 1) + 0.5) / 3) * 300
  const y = (i: number) => (i + 0.5) * ROW
  const line = (from: number, to: number) => {
    let d = `M ${x(from)} ${y(from)}`
    for (let i = from + 1; i <= to; i++) {
      const middle = (y(i - 1) + y(i)) / 2
      d += ` C ${x(i - 1)} ${middle}, ${x(i)} ${middle}, ${x(i)} ${y(i)}`
    }
    return d
  }

  if (!path)
    return (
      <section
        data-slot="level-select"
        aria-label={label}
        className={cn('w-full max-w-2xl text-foreground', className)}
        {...props}
      >
        {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: arrows move between the buttons inside */}
        <ol className="grid gap-2" onKeyDown={key}>
          {levels.map((l, i) => (
            <li key={l.id}>
              <Button
                ref={(el: HTMLElement | null) => {
                  spots.current[i] = el
                }}
                variant="ghost"
                tabIndex={i === at ? 0 : -1}
                aria-disabled={Boolean(l.needs)}
                aria-label={spoken(l, i)}
                onFocus={() => setAt(i)}
                onClick={() => play(i)}
                className={cn(
                  'relative h-auto w-full justify-start gap-4 whitespace-normal rounded-none bg-background/70 p-2 text-left font-normal text-base hover:bg-accent active:scale-100 [&_svg]:size-full',
                  'before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-brand before:opacity-0',
                  i === at && 'before:opacity-100',
                  l.needs && 'cursor-default text-muted-foreground hover:bg-background/70',
                )}
              >
                <span
                  aria-hidden
                  className="relative ml-1 grid aspect-video w-24 shrink-0 place-items-center overflow-hidden bg-muted sm:w-36"
                >
                  {l.needs ? (
                    <LockSimpleIcon weight="bold" className="size-5!" />
                  ) : (
                    <span className="absolute inset-0">{l.picture}</span>
                  )}
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="wrap-anywhere font-semibold">{l.name}</span>
                  <span className="text-muted-foreground text-sm">{l.needs ?? l.line}</span>
                </span>
                <span className="grid shrink-0 justify-items-end gap-1 pr-2 text-sm">
                  {l.best && <span className="font-medium text-foreground tabular-nums">{l.best}</span>}
                  {l.stars !== undefined && <LevelStars stars={l.stars} />}
                  {i === found && <span className="text-brand-text">Next</span>}
                </span>
              </Button>
            </li>
          ))}
        </ol>
      </section>
    )

  return (
    <section
      data-slot="level-select"
      aria-label={label}
      className={cn('mx-auto w-full max-w-sm text-foreground', className)}
      {...props}
    >
      {/* The panel sticks to the lower edge, but its box begins under the first level, so it can never lie on it. */}
      <div
        className="grid grid-cols-1"
        style={{ gridTemplateRows: `${ROW}px ${(levels.length - 1) * ROW}px ${PANEL}px` }}
      >
        <div className="relative" style={{ gridArea: '1 / 1 / 3 / 2' }}>
          <svg
            aria-hidden="true"
            viewBox={`0 0 300 ${levels.length * ROW}`}
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 size-full"
          >
            <path
              d={line(0, levels.length - 1)}
              className="stroke-border-strong"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray="1 14"
              vectorEffect="non-scaling-stroke"
            />
            {reached > 0 && (
              <path
                d={line(0, reached)}
                className="stroke-brand"
                strokeWidth={6}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
          {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: arrows move between the buttons inside */}
          <ol className="relative" onKeyDown={key}>
            {levels.map((l, i) => (
              <li key={l.id} className="grid grid-cols-3 place-items-center" style={{ height: ROW }}>
                <div
                  className="relative grid justify-items-center"
                  style={{ gridColumnStart: (LANES[i % LANES.length] ?? 1) + 1 }}
                >
                  <Button
                    ref={(el: HTMLElement | null) => {
                      spots.current[i] = el
                    }}
                    variant={l.needs ? 'secondary' : i === found ? 'primary' : 'outline'}
                    tabIndex={i === at ? 0 : -1}
                    aria-disabled={Boolean(l.needs)}
                    aria-current={i === found ? 'step' : undefined}
                    aria-label={spoken(l, i)}
                    onFocus={() => setAt(i)}
                    onClick={(e) => {
                      // A tap shows the level first. Enter, a gamepad and a double tap start it.
                      if (e.detail === 0 || e.detail > 1) play(i)
                      else setAt(i)
                    }}
                    className={cn(
                      // Keeps the level that has the focus clear of the panel while scrolling.
                      'h-auto scroll-mt-6 scroll-mb-36 rounded-xl p-0 font-semibold tabular-nums',
                      i === found ? 'size-18 text-2xl' : 'size-14 text-xl',
                      l.needs && 'text-muted-foreground',
                      i === at && 'outline-3 outline-ring outline-offset-3',
                    )}
                  >
                    {l.needs ? <LockSimpleIcon weight="bold" className="size-5!" /> : i + 1}
                  </Button>
                  {l.stars !== undefined && (
                    <span className="absolute top-full mt-1.5 rounded-sm bg-background px-1" aria-hidden>
                      <LevelStars stars={l.stars} />
                    </span>
                  )}
                  {l.done && l.stars === undefined && (
                    <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand text-brand-foreground">
                      <CheckIcon weight="bold" className="size-3!" />
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
        {/* A box of its own: sticky things may leave their grid area, but never their parent. */}
        <div
          className="pointer-events-none z-1 flex flex-col justify-end"
          style={{ gridArea: '2 / 1 / 4 / 2' }}
        >
          {level && (
            <div className="panel pointer-events-auto sticky bottom-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
              <div className="min-w-0" aria-live="polite">
                <p className="truncate font-semibold text-lg">{level.name}</p>
                <p className="line-clamp-3 text-muted-foreground text-sm">
                  {level.needs ??
                    (level.best ? `Your best: ${level.best}` : (level.line ?? 'Not played yet'))}
                </p>
              </div>
              {level.needs ? (
                <LockSimpleIcon aria-hidden weight="bold" className="mr-2 size-5 text-muted-foreground" />
              ) : (
                <Button size="lg" onClick={() => play(at)}>
                  {level.done ? 'Play again' : 'Play'}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
