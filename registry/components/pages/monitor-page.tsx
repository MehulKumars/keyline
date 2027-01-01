'use client'

import { ArrowsOutIcon, BellRingingIcon, SnowflakeIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Sparkline } from '@/components/ui/sparkline'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

type Mode = 'alarm' | 'watch' | 'cooling' | 'holding' | 'idle'

export interface Tank {
  id: string
  /** What is in it. */
  batch: string
  day: string
  mode: Mode
  temperature: number
  target: number
  /** Last readings, oldest first. */
  history: number[]
  /** For tanks that need someone: what is wrong. */
  note?: string
  acknowledged?: boolean
}

const wave = (around: number, drift = 0) =>
  Array.from({ length: 24 }, (_, i) => around + Math.sin(i * 1.7) * 0.12 + (drift * i) / 24)

/** Everything on the wall. Replace this object, the layout stays. */
export const monitorContent = {
  title: 'Cellar',
  unit: '°C',
  tanks: [
    {
      id: 'T1',
      batch: 'Dock Pale',
      day: 'Day 4',
      mode: 'holding',
      temperature: 19.1,
      target: 19,
      history: wave(19),
    },
    {
      id: 'T2',
      batch: 'Dock Pale',
      day: 'Day 4',
      mode: 'holding',
      temperature: 18.9,
      target: 19,
      history: wave(19),
    },
    {
      id: 'T3',
      batch: 'Harvest Rye',
      day: 'Day 9',
      mode: 'cooling',
      temperature: 11.6,
      target: 4,
      history: wave(18.4, -7),
    },
    {
      id: 'T4',
      batch: 'Lowtide Lager',
      day: 'Day 16',
      mode: 'holding',
      temperature: 10,
      target: 10,
      history: wave(10),
    },
    {
      id: 'T5',
      batch: 'Lowtide Lager',
      day: 'Day 16',
      mode: 'alarm',
      temperature: 14.8,
      target: 10,
      history: wave(10, 4.7),
      note: 'Warming for 40 minutes. The glycol valve is open.',
    },
    {
      id: 'T6',
      batch: 'Lowtide Lager',
      day: 'Day 2',
      mode: 'holding',
      temperature: 10.1,
      target: 10,
      history: wave(10),
    },
    {
      id: 'T7',
      batch: 'Oat Stout',
      day: 'Day 6',
      mode: 'holding',
      temperature: 20,
      target: 20,
      history: wave(20),
    },
    {
      id: 'T8',
      batch: 'Oat Stout',
      day: 'Day 6',
      mode: 'watch',
      temperature: 21.2,
      target: 20,
      history: wave(20, 1.2),
      note: 'One degree over and still rising',
    },
    {
      id: 'T9',
      batch: 'Empty',
      day: 'Cleaned',
      mode: 'idle',
      temperature: 16.4,
      target: 0,
      history: wave(16.4),
    },
    {
      id: 'T10',
      batch: 'Gorse Wheat',
      day: 'Day 1',
      mode: 'holding',
      temperature: 22,
      target: 22,
      history: wave(22),
    },
    {
      id: 'T11',
      batch: 'Gorse Wheat',
      day: 'Day 1',
      mode: 'holding',
      temperature: 21.9,
      target: 22,
      history: wave(22),
    },
    {
      id: 'T12',
      batch: 'Sour No. 7',
      day: 'Day 30',
      mode: 'holding',
      temperature: 24.1,
      target: 24,
      history: wave(24),
    },
    {
      id: 'T13',
      batch: 'Dock Pale',
      day: 'Day 11',
      mode: 'cooling',
      temperature: 7.3,
      target: 2,
      history: wave(18, -10.8),
    },
    {
      id: 'T14',
      batch: 'Dock Pale',
      day: 'Day 12',
      mode: 'holding',
      temperature: 2,
      target: 2,
      history: wave(2),
    },
    {
      id: 'T15',
      batch: 'Empty',
      day: 'Needs cleaning',
      mode: 'idle',
      temperature: 17,
      target: 0,
      history: wave(17),
    },
    {
      id: 'T16',
      batch: 'Barrel Porter',
      day: 'Day 58',
      mode: 'holding',
      temperature: 13,
      target: 13,
      history: wave(13),
    },
    {
      id: 'T17',
      batch: 'Barrel Porter',
      day: 'Day 58',
      mode: 'holding',
      temperature: 13.1,
      target: 13,
      history: wave(13),
    },
  ] as Tank[],
  events: [
    { time: '14:02', text: 'T5 passed 14 °C' },
    { time: '13:51', text: 'T8 one degree over' },
    { time: '13:40', text: 'T13 cooling started' },
    { time: '13:22', text: 'T5 glycol valve opened' },
    { time: '12:05', text: 'T9 cleaned, signed off by Ruth' },
    { time: '11:30', text: 'T3 cooling started' },
  ],
}

const MODE: Record<Mode, { word: string; line: string }> = {
  alarm: { word: 'Alarm', line: 'text-destructive-foreground' },
  watch: { word: 'Watch', line: 'text-warning' },
  cooling: { word: 'Cooling', line: 'text-chart-1' },
  holding: { word: 'Holding', line: 'text-chart-1' },
  idle: { word: 'Empty', line: 'text-muted-foreground' },
}

/** Leaves room around the goal, so a steady tank draws a steady line. */
const range = (t: Tank): [number, number] => {
  const around = t.mode === 'idle' ? t.history : [...t.history, t.target]
  return [Math.min(...around) - 1.5, Math.max(...around) + 1.5]
}
const degrees = (value: number) => value.toFixed(1)

/** Small live wobble, standing in for real sensors. */
function useReadings(first: Tank[], live: boolean) {
  const [tanks, setTanks] = useState(first)
  useEffect(() => {
    if (!live) return
    const timer = setInterval(
      () =>
        setTanks((now) =>
          now.map((t) => {
            const off = t.temperature - t.target
            // Stops near the goal, so a wall that stays on does not freeze or boil.
            const pull = t.mode === 'cooling' && off > 0 ? -0.05 : t.mode === 'alarm' && off < 8 ? 0.04 : 0
            const next = t.temperature + pull + (Math.random() - 0.5) * 0.08
            return { ...t, temperature: next, history: [...t.history.slice(1), next] }
          }),
        ),
      2500,
    )
    return () => clearInterval(timer)
  }, [live])
  return [tanks, setTanks] as const
}

function Clock() {
  const [now, setNow] = useState<string>()
  useEffect(() => {
    const tell = () => setNow(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))
    tell()
    const timer = setInterval(tell, 5000)
    return () => clearInterval(timer)
  }, [])
  return <span className="font-semibold text-xl tabular-nums">{now ?? '--:--'}</span>
}

export interface MonitorPageProps {
  content?: typeof monitorContent
  /** `error`: no readings arrive. The wall keeps the last values and says how old they are. */
  state?: 'ready' | 'loading' | 'empty' | 'error'
  className?: string
}

/**
 * A wall to read from across the room. Calm tanks are quiet, a tank in trouble is the only
 * filled one. Arrow keys move, Enter opens.
 */
export function MonitorPage({ content = monitorContent, state = 'ready', className }: MonitorPageProps) {
  const [tanks, setTanks] = useReadings(content.tanks, state === 'ready')
  const [show, setShow] = useState('all')
  const [open, setOpen] = useState<string | null>(null)
  const [events, setEvents] = useState(content.events)
  const wall = useRef<HTMLUListElement>(null)
  const rows = state === 'empty' || state === 'loading' ? [] : tanks
  const alarms = rows.filter((t) => t.mode === 'alarm')
  const watch = rows.filter((t) => t.mode === 'watch')
  const loud = alarms.filter((t) => !t.acknowledged)
  const shown = rows.filter(
    (t) =>
      show === 'all' || (show === 'trouble' ? t.mode === 'alarm' || t.mode === 'watch' : t.mode !== 'idle'),
  )
  const tank = tanks.find((t) => t.id === open)

  const move = (event: KeyboardEvent) => {
    const cells = [...(wall.current?.querySelectorAll<HTMLElement>('button') ?? [])]
    const at = cells.indexOf(document.activeElement as HTMLElement)
    if (at < 0) return
    const here = cells[at]?.getBoundingClientRect()
    const below = (dir: 1 | -1) =>
      cells
        .map((c) => ({ c, r: c.getBoundingClientRect() }))
        .filter(({ r }) => here && (dir > 0 ? r.top > here.top + 4 : r.top < here.top - 4))
        .sort(
          (a, b) =>
            dir * (a.r.top - b.r.top) ||
            Math.abs(a.r.left - (here?.left ?? 0)) - Math.abs(b.r.left - (here?.left ?? 0)),
        )[0]?.c
    const next = {
      ArrowRight: cells[at + 1],
      ArrowLeft: cells[at - 1],
      ArrowDown: below(1),
      ArrowUp: below(-1),
    }[event.key]
    if (!next) return
    event.preventDefault()
    next.focus()
  }

  const acknowledge = (id: string) => {
    setTanks((now) => now.map((t) => (t.id === id ? { ...t, acknowledged: true } : t)))
    setEvents((now) => [{ time: 'Now', text: `${id} alarm taken by you` }, ...now])
  }

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col bg-background text-foreground lg:h-dvh lg:overflow-hidden',
        className,
      )}
    >
      <header className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3">
        <h1 className="font-semibold text-xl">{content.title}</h1>
        <p role="status" className="flex items-center gap-4 text-sm">
          <span
            className={cn(
              'flex items-center gap-1.5',
              alarms.length ? 'font-semibold text-destructive-text' : 'text-muted-foreground',
            )}
          >
            {alarms.length > 0 && <WarningCircleIcon aria-hidden weight="fill" className="size-4" />}
            {alarms.length} {alarms.length === 1 ? 'alarm' : 'alarms'}
          </span>
          <span className={cn('text-muted-foreground', watch.length && 'text-warning-text')}>
            {watch.length} to watch
          </span>
          <span className="text-muted-foreground max-sm:hidden">
            {rows.length - alarms.length - watch.length} fine
          </span>
        </p>
        <div className="ml-auto flex items-center gap-3">
          <ToggleGroup
            aria-label="Which tanks"
            value={[show]}
            onValueChange={([next]) => setShow(next as string)}
            className="h-control-sm"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="full">Full</ToggleGroupItem>
            <ToggleGroupItem value="trouble">In trouble</ToggleGroupItem>
          </ToggleGroup>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Fill the screen"
            className="max-sm:hidden"
            // The whole document, because the sheet with the details is drawn in the body.
            onClick={() => document.documentElement.requestFullscreen?.()}
          >
            <ArrowsOutIcon />
          </Button>
          <Clock />
        </div>
      </header>

      {state === 'error' && (
        <p
          role="alert"
          className="flex items-center gap-2 bg-warning px-4 py-2 font-medium text-sm text-warning-foreground"
        >
          <WarningCircleIcon aria-hidden weight="fill" className="size-4 shrink-0" />
          No readings since 14:02. These are old values. Check the box by the cellar door, its light should be
          green.
        </p>
      )}

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <main className="min-h-0 overflow-y-auto p-px">
          {state === 'loading' ? (
            <div
              aria-busy="true"
              className="grid min-h-full auto-rows-[minmax(8.5rem,1fr)] grid-cols-2 gap-px sm:grid-cols-3 xl:grid-cols-5"
            >
              <span className="sr-only">Loading tanks</span>
              {Array.from({ length: 15 }, (_, i) => (
                <div key={i} className="grid content-between p-3 outline outline-border">
                  <Skeleton shape="text" className="w-20" />
                  <Skeleton className="h-9 w-24" />
                </div>
              ))}
            </div>
          ) : shown.length === 0 ? (
            <Empty className="h-full justify-center">
              <EmptyTitle as="h2">{rows.length ? 'No tank is in trouble' : 'No tanks yet'}</EmptyTitle>
              <EmptyDescription>
                {rows.length
                  ? 'All of them hold their temperature.'
                  : 'Plug a sensor into the box by the cellar door. It shows up here within a minute.'}
              </EmptyDescription>
            </Empty>
          ) : (
            <ul
              ref={wall}
              onKeyDown={move}
              className={cn(
                'grid auto-rows-[minmax(8.5rem,1fr)] grid-flow-dense grid-cols-2 gap-px sm:grid-cols-3 lg:min-h-full xl:grid-cols-5',
                state === 'error' && 'grayscale',
              )}
            >
              {shown.map((t) => {
                const alarm = t.mode === 'alarm'
                const hot = alarm && !t.acknowledged
                return (
                  <li key={t.id} className={cn('min-w-0', alarm && 'col-span-2 row-span-2')}>
                    {/* design-ok: the whole cell is the control */}
                    <button
                      type="button"
                      aria-label={`${t.id}, ${t.batch}, ${MODE[t.mode].word}, ${degrees(t.temperature)} degrees`}
                      onClick={() => setOpen(t.id)}
                      className={cn(
                        'flex size-full flex-col p-3 text-left text-sm outline outline-border -outline-offset-0 hover:bg-muted focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2',
                        alarm && 'p-5',
                        hot && 'bg-destructive text-destructive-foreground hover:bg-destructive-hover',
                        alarm && t.acknowledged && 'bg-destructive-soft hover:bg-destructive-soft',
                      )}
                    >
                      <span className="flex w-full items-center gap-2">
                        <span className={cn('font-semibold', alarm && 'text-xl')}>{t.id}</span>
                        <span className={cn('min-w-0 truncate', !hot && 'text-muted-foreground')}>
                          {t.batch}
                        </span>
                        <span
                          className={cn(
                            'ml-auto flex shrink-0 items-center gap-1 text-xs',
                            t.mode === 'watch'
                              ? 'font-semibold text-warning-text'
                              : !hot && 'text-muted-foreground',
                          )}
                        >
                          {t.mode === 'cooling' && <SnowflakeIcon aria-hidden className="size-3.5" />}
                          {alarm && <BellRingingIcon aria-hidden weight="fill" className="size-3.5" />}
                          {alarm && t.acknowledged ? 'Taken' : MODE[t.mode].word}
                        </span>
                      </span>
                      <span className="mt-auto flex w-full items-end justify-between gap-3">
                        <span className="grid">
                          {alarm && <span className="max-w-[30ch] pb-3">{t.note}</span>}
                          <span
                            className={cn(
                              'tabular-nums',
                              'type-display',
                              // design-ok: the one number to read from across the room
                              alarm ? 'text-[clamp(4rem,9vw,8rem)] leading-none' : 'text-5xl',
                              t.mode === 'idle' && 'text-muted-foreground',
                              t.mode === 'watch' && 'text-warning-text',
                            )}
                          >
                            {degrees(t.temperature)}
                          </span>
                          <span className={cn('text-xs', !hot && 'text-muted-foreground')}>
                            {t.mode === 'idle'
                              ? t.day
                              : `Goal ${t.target} ${content.unit}, ${t.day.toLowerCase()}`}
                          </span>
                        </span>
                        <Sparkline
                          aria-hidden
                          data={t.history}
                          label={`${t.id} temperature`}
                          format={degrees}
                          range={range(t)}
                          className={cn(
                            'mb-1 h-8 w-20 shrink',
                            alarm && 'h-24 w-44',
                            alarm && t.acknowledged ? 'text-destructive-text' : MODE[t.mode].line,
                          )}
                        />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </main>

        <aside
          aria-label="What happened"
          className="min-h-0 overflow-y-auto border-t p-4 lg:border-t-0 lg:border-l"
        >
          {loud.length > 0 && state !== 'loading' && (
            <Button className="mb-5 w-full" onClick={() => loud[0] && acknowledge(loud[0].id)}>
              Take the {loud[0]?.id} alarm
            </Button>
          )}
          <h2 className="pb-2 font-semibold text-sm">Today</h2>
          {state === 'loading' ? (
            <Skeleton shape="text" lines={6} />
          ) : state === 'empty' ? (
            <p className="text-muted-foreground text-sm">Alarms and changes are listed here.</p>
          ) : (
            <ol className="grid gap-2.5 text-sm">
              {events.map((e, i) => (
                <li key={`${e.time}-${i}`} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-2">
                  <span className="text-muted-foreground tabular-nums">{e.time}</span>
                  <span>{e.text}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      <Sheet open={Boolean(tank)} onOpenChange={(on) => !on && setOpen(null)}>
        {tank && (
          <SheetContent>
            <SheetHeader>
              <SheetTitle>
                {tank.id}, {tank.batch}
              </SheetTitle>
              <SheetDescription>{tank.note ?? `${MODE[tank.mode].word}. Nothing to do.`}</SheetDescription>
            </SheetHeader>
            <SheetBody className="grid content-start gap-6">
              <p className="type-display text-5xl tabular-nums">
                {degrees(tank.temperature)} {content.unit}
              </p>
              <Sparkline
                data={tank.history}
                label={`${tank.id}, last hour`}
                format={(v) => `${degrees(v)} ${content.unit}`}
                range={range(tank)}
                className="h-28 w-full"
              />
              <DescriptionList>
                <DescriptionItem term="Goal">
                  {tank.mode === 'idle' ? 'None' : `${tank.target} ${content.unit}`}
                </DescriptionItem>
                <DescriptionItem term="Batch">{tank.batch}</DescriptionItem>
                <DescriptionItem term="Stage">{tank.day}</DescriptionItem>
              </DescriptionList>
            </SheetBody>
            {tank.mode === 'alarm' && (
              <SheetFooter>
                <Button disabled={tank.acknowledged} onClick={() => acknowledge(tank.id)}>
                  {tank.acknowledged ? 'Alarm taken' : 'Take the alarm'}
                </Button>
              </SheetFooter>
            )}
          </SheetContent>
        )}
      </Sheet>
    </div>
  )
}
