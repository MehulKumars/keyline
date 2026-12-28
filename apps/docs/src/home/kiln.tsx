import { DotsThreeIcon, PlusIcon } from '@phosphor-icons/react'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Meter } from '@/components/ui/meter'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Timeline, TimelineItem } from '@/components/ui/timeline'
import { Toaster, toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { type Curve, clock, firing, PLACES, PROGRAMS, type ProgramId, START_LOAD, tempAt } from './firing'

/**
 * The opening of the home page: the kit at work on one small job, running a pottery kiln.
 * Everything in it is a real part and every control does something to the others.
 */

const WIDE = 1000
const HIGH = 360
const TOP = 1320

function CurvePlot({
  curve,
  at,
  onLook,
}: {
  curve: Curve
  at: number | null
  onLook: (t: number | null) => void
}) {
  const x = (t: number) => (t / curve.total) * WIDE
  const y = (c: number) => HIGH - (c / TOP) * HIGH
  const line = curve.points
    .map(([t, c], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(c).toFixed(1)}`)
    .join('')
  const step = curve.total > 26 ? 6 : 4
  const hours = Array.from({ length: Math.floor(curve.total / step) + 1 }, (_, i) => i * step)
  const pin =
    at === null
      ? null
      : { left: `${(at / curve.total) * 100}%`, top: `${(y(tempAt(curve, at)) / HIGH) * 100}%` }
  return (
    <div className="pb-7">
      <div
        data-line
        className="relative h-64 touch-pan-y border-b sm:h-80"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          onLook(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * curve.total)
        }}
        onPointerLeave={() => onLook(null)}
      >
        {[500, 1000].map((c) => (
          <div key={c} className="absolute inset-x-0 border-t" style={{ top: `${(y(c) / HIGH) * 100}%` }}>
            <span className="absolute top-1 right-0 text-muted-foreground text-xs tabular-nums">{c} °C</span>
          </div>
        ))}
        <svg
          role="img"
          aria-label={`Kiln temperature over ${clock(curve.total)}, up to ${curve.top} degrees`}
          viewBox={`0 0 ${WIDE} ${HIGH}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <path d={`${line}L${WIDE} ${HIGH}L0 ${HIGH}Z`} className="fill-brand-soft" />
          <path
            d={line}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-2 stroke-brand"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        {pin && (
          <>
            <div className="absolute inset-y-0 w-px bg-border-strong" style={{ left: pin.left }} />
            <div
              className="absolute size-3 -translate-1/2 rounded-full border-2 border-background bg-foreground"
              style={pin}
            />
          </>
        )}
        {hours.map((h) => (
          <span
            key={h}
            className={cn(
              'absolute top-full whitespace-nowrap pt-2 text-muted-foreground text-xs tabular-nums',
              // The last one ends where the chart ends, so it stays inside the page on a phone.
              h > 0 && (h > curve.total * 0.95 ? '-translate-x-full' : '-translate-x-1/2'),
            )}
            style={{ left: `${(h / curve.total) * 100}%` }}
          >
            {h === 0 ? 'Now' : `${h} h`}
          </span>
        ))}
      </div>
    </div>
  )
}

export function Kiln() {
  const [program, setProgram] = useState<ProgramId>('glaze')
  const [top, setTop] = useState(PROGRAMS.glaze.top)
  const [hold, setHold] = useState(15)
  const [fan, setFan] = useState(false)
  const [load, setLoad] = useState(START_LOAD)
  const [piece, setPiece] = useState('')
  const [lookAt, setLookAt] = useState<number | null>(null)
  const [run, setRun] = useState<number | null>(null)
  const [starting, setStarting] = useState(false)
  const timer = useRef(0)
  const curve = useMemo(() => firing({ program, top, hold, fan }), [program, top, hold, fan])
  const damp = load.filter((p) => p.damp)
  const running = run !== null

  // Two hours of firing pass in one second, so a visitor can see it finish.
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    let frame = requestAnimationFrame(function next(now) {
      const passed = ((now - last) / 1000) * 2
      last = now
      setRun((t) => (t === null ? null : Math.min(curve.total, t + passed)))
      frame = requestAnimationFrame(next)
    })
    return () => cancelAnimationFrame(frame)
  }, [running, curve])
  useEffect(() => {
    if (run === null || run < curve.total) return
    setRun(null)
    toast.success('Kiln 2 is cool enough to open', { description: `The load came down to 80 °C.` })
  }, [run, curve])
  useEffect(() => () => clearTimeout(timer.current), [])

  const start = () => {
    setStarting(true)
    timer.current = window.setTimeout(() => {
      setStarting(false)
      setRun(0)
      toast('Firing started', { description: 'Two hours pass every second here.' })
    }, 700)
  }
  const pick = (id: ProgramId) => {
    setProgram(id)
    setTop(PROGRAMS[id].top)
  }
  const add = (e: FormEvent) => {
    e.preventDefault()
    const title = piece.trim()
    if (!title || load.length >= PLACES) return
    setLoad([...load, { id: Date.now(), title, maker: 'You', note: 'just added', damp: false }])
    setPiece('')
  }

  const at = lookAt ?? run
  const shown = Math.round(at === null ? curve.top : tempAt(curve, at))
  const phase = at === null ? 'At the top' : `${clock(at)} in, ${curve.phase(at)}`

  return (
    <div className="grid gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 content-start gap-14">
        <section aria-label="Firing curve">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <p>
              {/* Headline tracking is made for letters. Digits of equal width touch with it. */}
              <span data-line className="type-display block text-6xl tabular-nums tracking-normal">
                {shown} °C
              </span>
              <span data-line className="mt-1 block text-muted-foreground">
                {phase}
              </span>
            </p>
            <p data-line className="text-muted-foreground tabular-nums">
              {clock(curve.total)} until it can be opened
            </p>
          </div>
          <CurvePlot curve={curve} at={at} onLook={setLookAt} />
        </section>

        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-[minmax(0,1fr)_15rem]">
          <section aria-label="Pieces in the kiln" className="min-w-0">
            <ul className="divide-y">
              {load.map((p) => (
                <li key={p.id} data-line className="flex items-center gap-3 py-2.5 first:pt-0">
                  <Avatar name={p.maker} size="sm" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{p.title}</p>
                    <p className="truncate text-muted-foreground">
                      {p.maker}, {p.note}
                    </p>
                  </div>
                  <Badge variant={p.damp ? 'warning' : 'neutral'}>{p.damp ? 'Damp' : 'Dry'}</Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${p.title}`} />}
                    >
                      <DotsThreeIcon weight="bold" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => setLoad(load.map((o) => (o === p ? { ...p, damp: !p.damp } : o)))}
                      >
                        {p.damp ? 'Mark as dry' : 'Mark as damp'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => {
                          setLoad(load.filter((o) => o !== p))
                          toast(`${p.title} taken out`, {
                            action: { label: 'Undo', onClick: () => setLoad(load) },
                          })
                        }}
                      >
                        Take out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              ))}
            </ul>
            <form onSubmit={add} className="mt-3">
              <InputGroup>
                <InputGroupInput
                  value={piece}
                  onChange={(e) => setPiece(e.target.value)}
                  placeholder={load.length < PLACES ? 'Add a piece' : 'The shelves are full'}
                  aria-label="Add a piece"
                  disabled={load.length >= PLACES}
                />
                <InputGroupButton type="submit" disabled={!piece.trim()}>
                  <PlusIcon weight="bold" /> Add
                </InputGroupButton>
              </InputGroup>
            </form>
          </section>

          <div className="grid content-start gap-8">
            <Meter
              label="Shelf space"
              value={load.length}
              max={PLACES}
              format={(v, m) => `${v} of ${m} places`}
            />
            {damp.length > 0 && (
              <Alert variant="warning">
                <AlertTitle>
                  {damp.length === 1 ? `${damp[0]?.title} is` : `${damp.length} pieces are`} still damp
                </AlertTitle>
                <AlertDescription>Damp clay can burst above 100 °C.</AlertDescription>
                <AlertActions>
                  <Button size="sm" variant="outline" onClick={() => setLoad(load.filter((p) => !p.damp))}>
                    Leave {damp.length === 1 ? 'it' : 'them'} out
                  </Button>
                </AlertActions>
              </Alert>
            )}
          </div>
        </div>
      </div>

      <section aria-label="Firing settings" className="grid content-start gap-7">
        <RadioGroup
          aria-label="Program"
          value={program}
          onValueChange={(v) => pick(v as ProgramId)}
          disabled={running}
        >
          {(Object.keys(PROGRAMS) as ProgramId[]).map((id) => (
            <RadioCard
              key={id}
              value={id}
              title={PROGRAMS[id].title}
              aside={`${PROGRAMS[id].top} °C`}
              description={PROGRAMS[id].about}
            />
          ))}
        </RadioGroup>

        <div className="grid gap-4 text-sm">
          <div>
            <p className="flex justify-between">
              <span className="font-medium">Top temperature</span>
              <span className="text-muted-foreground tabular-nums">{top} °C</span>
            </p>
            <Slider
              value={top}
              onValueChange={(v) => setTop(v as number)}
              min={700}
              max={1280}
              step={5}
              disabled={running}
              thumbLabels={['Top temperature']}
              formatValue={(n) => `${n} °C`}
            />
          </div>
          <div>
            <p className="flex justify-between">
              <span className="font-medium">Hold at the top</span>
              <span className="text-muted-foreground tabular-nums">{hold} min</span>
            </p>
            <Slider
              value={hold}
              onValueChange={(v) => setHold(v as number)}
              max={120}
              step={5}
              disabled={running}
              thumbLabels={['Hold at the top']}
              formatValue={(n) => `${n} min`}
            />
          </div>
          <Label className="flex items-center justify-between gap-4">
            Run the fan while it cools
            <Switch checked={fan} onCheckedChange={setFan} disabled={running} />
          </Label>
        </div>

        {running ? (
          <AlertDialog>
            <AlertDialogTrigger render={<Button size="lg" variant="outline" />}>
              Stop firing
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Stop the firing?</AlertDialogTitle>
                <AlertDialogDescription>
                  The kiln starts to cool at once. Stopping before the top can leave the glaze dull.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose render={<Button variant="ghost" />}>Keep firing</AlertDialogClose>
                <AlertDialogClose render={<Button variant="destructive" />} onClick={() => setRun(null)}>
                  Stop firing
                </AlertDialogClose>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button size="lg" loading={starting} onClick={start} disabled={load.length === 0}>
            Start firing
          </Button>
        )}

        <Timeline>
          {curve.events.map((e) => (
            <TimelineItem
              key={e.title}
              title={e.title}
              time={`After ${clock(e.at)}`}
              tone={at !== null && at >= e.at ? 'brand' : 'neutral'}
              className={cn('tabular-nums', at !== null && at < e.at && 'opacity-55')}
            />
          ))}
        </Timeline>
      </section>
      <Toaster />
    </div>
  )
}
