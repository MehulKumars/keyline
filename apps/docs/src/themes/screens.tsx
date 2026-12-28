import {
  CheckIcon,
  DropIcon,
  HouseIcon,
  LeafIcon,
  PlayIcon,
  PlusIcon,
  SunIcon,
  UserIcon,
} from '@phosphor-icons/react'
import { type ComponentType, useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemMeta,
  ItemTitle,
} from '@/components/ui/item'
import { Progress } from '@/components/ui/progress'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Sparkline } from '@/components/ui/sparkline'
import { Stat } from '@/components/ui/stat'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

/** One small, believable screen per theme, each the kind of product the theme is for. */

function Domains() {
  const [names, setNames] = useState(['harbourmap.app', 'docs.harbourmap.app', 'harbour-map.in'])
  const [draft, setDraft] = useState('')
  return (
    <div className="mx-auto grid max-w-2xl gap-8 px-6 py-12 sm:px-10">
      <div>
        <h3 className="type-display text-3xl">Domains</h3>
        <p className="mt-2 text-muted-foreground">People reach Harbour Map at any of these addresses.</p>
      </div>
      <ItemGroup className="border-y">
        {names.map((n, i) => (
          <Item key={n}>
            <ItemContent>
              <ItemTitle>{n}</ItemTitle>
              <ItemDescription>
                {i === 0
                  ? 'Main address'
                  : i < 3
                    ? 'Sends people to the main address'
                    : 'Waiting for the DNS record'}
              </ItemDescription>
            </ItemContent>
            <Badge variant={i < 3 ? 'success' : 'warning'}>{i < 3 ? 'Connected' : 'Checking'}</Badge>
          </Item>
        ))}
      </ItemGroup>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.trim() && !names.includes(draft.trim())) setNames([...names, draft.trim()])
          setDraft('')
        }}
      >
        <InputGroup>
          <InputGroupInput
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="another-address.com"
            aria-label="New domain"
          />
          <InputGroupButton type="submit">Add domain</InputGroupButton>
        </InputGroup>
      </form>
    </div>
  )
}

const QUEUES = [
  {
    name: 'thumbnails',
    waiting: 1840,
    rate: '212/s',
    oldest: '9 s',
    state: 'ok',
    data: [4, 6, 5, 8, 7, 9, 12, 10, 14],
  },
  {
    name: 'invoice-mail',
    waiting: 12,
    rate: '3/s',
    oldest: '1 s',
    state: 'ok',
    data: [3, 3, 4, 3, 2, 3, 4, 3, 3],
  },
  {
    name: 'search-index',
    waiting: 40210,
    rate: '95/s',
    oldest: '7 min',
    state: 'slow',
    data: [2, 3, 5, 9, 14, 20, 26, 31, 38],
  },
  {
    name: 'webhooks',
    waiting: 318,
    rate: '0/s',
    oldest: '22 min',
    state: 'stopped',
    data: [8, 9, 8, 7, 7, 3, 1, 0, 0],
  },
  { name: 'exports', waiting: 4, rate: '1/s', oldest: '4 s', state: 'ok', data: [1, 2, 1, 1, 3, 1, 1, 2, 1] },
]

function Queues() {
  const [only, setOnly] = useState('all')
  const rows = QUEUES.filter((q) => only === 'all' || q.state !== 'ok')
  return (
    <div className="grid min-h-112 content-start gap-6 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-lg">Queues</h3>
        <ToggleGroup aria-label="Show" value={[only]} onValueChange={([v]) => v && setOnly(v)}>
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          <ToggleGroupItem value="trouble">Needs a look</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="grid gap-x-10 gap-y-5 border-y py-5 sm:grid-cols-2">
        <Stat
          label="Jobs waiting"
          value="42,384"
          change={{ text: '18,200 more than an hour ago', direction: 'up', tone: 'bad' }}
          data={[9, 10, 9, 12, 16, 21, 28, 35, 42]}
        />
        <Stat
          label="Finished per second"
          value="311"
          change={{ text: 'Same as an hour ago', direction: 'flat' }}
          data={[30, 32, 31, 33, 31, 30, 32, 31, 31]}
        />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Queue</TableHead>
            <TableHead>State</TableHead>
            <TableHead numeric>Waiting</TableHead>
            <TableHead numeric>Rate</TableHead>
            <TableHead numeric>Oldest job</TableHead>
            <TableHead>Last hour</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((q) => (
            <TableRow key={q.name}>
              <TableCell className="font-medium">{q.name}</TableCell>
              <TableCell>
                <Badge
                  dot
                  variant={q.state === 'ok' ? 'success' : q.state === 'slow' ? 'warning' : 'destructive'}
                >
                  {q.state === 'ok' ? 'Running' : q.state === 'slow' ? 'Falling behind' : 'Stopped'}
                </Badge>
              </TableCell>
              <TableCell numeric>{q.waiting.toLocaleString('en')}</TableCell>
              <TableCell numeric>{q.rate}</TableCell>
              <TableCell numeric>{q.oldest}</TableCell>
              <TableCell>
                <Sparkline data={q.data} label={`${q.name}, last hour`} className="h-6 w-24" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function Lesson() {
  const [answer, setAnswer] = useState<string | null>(null)
  return (
    <div className="grid gap-x-14 gap-y-10 px-6 py-12 sm:px-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <article className="max-w-[60ch]">
        <h3 className="type-display text-4xl">Why the tide is late every day</h3>
        <p className="mt-6 text-lg">
          Write down when high water comes to your beach, and do it again tomorrow. It will be about fifty
          minutes later. The sea has not become slow. The moon has moved.
        </p>
        <p className="mt-4">
          While the earth turns once, the moon goes a little further along its own path. Your beach has to
          turn for another fifty minutes before it faces the moon again, and the high water comes with it.
        </p>
        <p className="mt-4">
          Fishing towns knew this long before anyone could say why. Their tables simply added the same step to
          every day.
        </p>
      </article>
      <aside className="self-end">
        <p className="font-semibold" id="tide-question">
          High water was at 06:10 today. When is it tomorrow?
        </p>
        <RadioGroup
          aria-labelledby="tide-question"
          className="mt-4"
          value={answer}
          onValueChange={(v) => setAnswer(v as string)}
        >
          <RadioCard value="05:20" title="About 05:20" />
          <RadioCard value="06:10" title="06:10 again" />
          <RadioCard value="07:00" title="About 07:00" />
        </RadioGroup>
        <p className="mt-4 min-h-[3lh] text-muted-foreground text-sm" aria-live="polite">
          {answer === '07:00' && 'Yes. Fifty minutes later, because the moon has moved on.'}
          {answer && answer !== '07:00' && 'Not quite. Think about which way the moon has moved since today.'}
        </p>
      </aside>
    </div>
  )
}

function Fair() {
  return (
    <div className="grid lg:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col justify-between gap-16 bg-brand p-6 text-brand-foreground sm:p-10">
        <h3 className="type-display text-6xl">Bring paper, scissors and one good idea</h3>
        <p className="max-w-[34ch] text-lg">
          The Kochi zine fair is a day of folding, stapling and swapping. Tables are free for anyone who made
          something this year.
        </p>
      </div>
      <div className="flex flex-col justify-between gap-10 p-6 sm:p-10">
        <dl className="grid gap-5 text-lg">
          <div>
            <dt className="text-muted-foreground text-sm">When</dt>
            <dd className="font-semibold">Saturday 13 February, 10:00 to 18:00</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">Where</dt>
            <dd className="font-semibold">The old rope factory, Mattancherry</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">Cost</dt>
            <dd className="font-semibold">Nothing. Bring something to swap.</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-3">
          <Button size="lg">Ask for a table</Button>
          <Button size="lg" variant="outline">
            Just visit
          </Button>
        </div>
      </div>
    </div>
  )
}

const PLANTS = [
  { name: 'Curry leaf', place: 'Kitchen window', every: 'Every 2 days' },
  { name: 'Money plant', place: 'Bathroom shelf', every: 'Every week' },
  { name: 'Tulsi', place: 'Balcony', every: 'Every day' },
]

function Plants() {
  const [done, setDone] = useState<string[]>(['Tulsi'])
  const [away, setAway] = useState(false)
  return (
    <div className="grid justify-center gap-8 bg-sunken px-4 py-10 sm:grid-cols-[repeat(2,minmax(0,21rem))]">
      <div className="flex min-h-128 flex-col rounded-2xl bg-background p-5 shadow-sm">
        <h3 className="type-display text-3xl">Water today</h3>
        <Progress aria-label="Plants watered" value={done.length} max={PLANTS.length} className="mt-4" />
        <ul className="mt-5 grid gap-2">
          {PLANTS.map((p) => (
            <li key={p.name}>
              {/* biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control */}
              <label className="panel flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3">
                <LeafIcon weight="fill" className="size-6 shrink-0 text-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="block truncate text-muted-foreground text-sm">{p.place}</span>
                </span>
                <Checkbox
                  checked={done.includes(p.name)}
                  onCheckedChange={(on) => setDone(on ? [...done, p.name] : done.filter((n) => n !== p.name))}
                />
              </label>
            </li>
          ))}
        </ul>
        <nav aria-label="App" className="mt-auto flex justify-around pt-6 text-muted-foreground text-xs">
          {(
            [
              [HouseIcon, 'Today'],
              [LeafIcon, 'Plants'],
              [UserIcon, 'You'],
            ] as const
          ).map(([Icon, name], i) => (
            <span
              key={name}
              className={
                i === 0
                  ? 'grid justify-items-center gap-1 font-semibold text-brand-text'
                  : 'grid justify-items-center gap-1'
              }
            >
              <Icon weight={i === 0 ? 'fill' : 'regular'} className="size-6" />
              {name}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex min-h-128 flex-col rounded-2xl bg-background p-5 shadow-sm max-sm:hidden">
        <h3 className="type-display text-3xl">Curry leaf</h3>
        <p className="mt-1 text-muted-foreground">Kitchen window, since March</p>
        <ItemGroup className="mt-4">
          <Item>
            <ItemMedia>
              <DropIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Water</ItemTitle>
            </ItemContent>
            <ItemMeta>Every 2 days</ItemMeta>
          </Item>
          <Item>
            <ItemMedia>
              <SunIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Light</ItemTitle>
            </ItemContent>
            <ItemMeta>Full sun, 6 hours</ItemMeta>
          </Item>
          <Item>
            <ItemMedia>
              <Avatar name="Asha Menon" size="xs" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Away this week</ItemTitle>
              <ItemDescription>Asha waters it for you</ItemDescription>
            </ItemContent>
            <Switch checked={away} onCheckedChange={setAway} aria-label="Away this week" />
          </Item>
        </ItemGroup>
        <Button size="lg" className="mt-auto w-full">
          <DropIcon weight="fill" /> Watered it
        </Button>
      </div>
    </div>
  )
}

/** A night sea drawn from the theme's own colours. */
function Lighthouse() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 560"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 size-full"
    >
      <rect width="1200" height="560" className="fill-sunken" />
      <path d="M842 196L0 40V250Z" className="fill-brand opacity-15" />
      <path d="M842 196L0 96V186Z" className="fill-brand opacity-20" />
      <rect y="372" width="1200" height="188" className="fill-card" />
      <path d="M0 372H1200" className="stroke-border-strong" />
      {[396, 414, 440, 476].map((y, i) => (
        <path
          key={y}
          d={`M${130 - i * 40} ${y}h${150 + i * 60}M${430 + i * 30} ${y + 6}h${90 + i * 40}`}
          className="stroke-2 stroke-brand opacity-25"
        />
      ))}
      <path d="M690 560C730 440 780 400 850 392C940 384 1040 430 1200 408V560Z" className="fill-background" />
      <path d="M828 396L834 214H852L858 396Z" className="fill-border-strong" />
      <path d="M831 300H855L856 334H830Z" className="fill-background" />
      <rect x="828" y="206" width="30" height="8" className="fill-foreground" />
      <rect x="834" y="184" width="18" height="22" className="fill-brand" />
      <path d="M830 184H856L843 168Z" className="fill-foreground" />
    </svg>
  )
}

function Game() {
  const [saved, setSaved] = useState(false)
  return (
    <div className="relative flex min-h-128 flex-col justify-end overflow-hidden p-6 sm:p-10">
      <Lighthouse />
      <div className="relative max-w-md">
        <h3 className="type-display text-6xl">The last keeper</h3>
        <p className="mt-3 text-lg">
          The relief boat is eleven days late. Something under the water has started to answer the light.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg">
            <PlayIcon weight="fill" /> Watch the trailer
          </Button>
          <Button size="lg" variant="secondary" aria-pressed={saved} onClick={() => setSaved(!saved)}>
            {saved ? <CheckIcon weight="bold" /> : <PlusIcon weight="bold" />}
            {saved ? 'On your list' : 'Add to your list'}
          </Button>
        </div>
        <Separator className="mt-7 mb-4" />
        <p className="text-muted-foreground text-sm">Out in autumn for PC. Best played with headphones.</p>
      </div>
    </div>
  )
}

const TESTS = [
  { name: 'Haemoglobin', value: 13.8, unit: 'g/dL', low: 12, high: 15.5, from: 8, to: 18 },
  { name: 'Ferritin', value: 9, unit: 'ng/mL', low: 15, high: 150, from: 0, to: 180 },
  { name: 'Fasting glucose', value: 91, unit: 'mg/dL', low: 70, high: 99, from: 50, to: 130 },
  { name: 'Vitamin B12', value: 310, unit: 'pg/mL', low: 200, high: 900, from: 100, to: 1000 },
]

function BloodTest() {
  const [asked, setAsked] = useState(false)
  return (
    <div className="grid gap-x-14 gap-y-10 px-6 py-12 sm:px-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="flex flex-col items-start">
        <h3 className="type-display text-3xl">One of your four results is low</h3>
        <p className="mt-4">
          Your iron store is under the usual range. This is common and can be treated. Dr Nair has seen it and
          wants to talk to you this week.
        </p>
        <Button className="mt-6" disabled={asked} onClick={() => setAsked(true)}>
          Ask for a call
        </Button>
        <p className="mt-3 min-h-[2lh] text-muted-foreground text-sm" aria-live="polite">
          {asked && 'The clinic calls you on Tuesday between 09:00 and 11:00.'}
        </p>
      </div>
      <ul className="divide-y border-y">
        {TESTS.map((t) => {
          const at = (v: number) => `${((v - t.from) / (t.to - t.from)) * 100}%`
          const low = t.value < t.low
          return (
            <li key={t.name} className="grid gap-x-8 gap-y-3 py-4 sm:grid-cols-[1fr_12rem] sm:items-center">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{t.name}</span>
                <span className="tabular-nums">
                  <span className="font-semibold text-xl">{t.value}</span> {t.unit}
                </span>
              </div>
              <div className="grid gap-2 text-sm">
                <span aria-hidden="true" className="relative h-2 rounded-full bg-muted">
                  <span
                    className="absolute inset-y-0 rounded-full bg-brand-line"
                    style={{ left: at(t.low), right: `calc(100% - ${at(t.high)})` }}
                  />
                  <span
                    className={cn(
                      'absolute -inset-y-1 w-1 -translate-x-1/2 rounded-full',
                      low ? 'bg-destructive' : 'bg-foreground',
                    )}
                    style={{ left: at(t.value) }}
                  />
                </span>
                <span className={low ? 'text-destructive-text' : 'text-muted-foreground'}>
                  {low ? 'Low. ' : ''}Usual is {t.low} to {t.high}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const ORANGES = [
  { value: 'half', title: 'Half a dozen', price: '₹60' },
  { value: 'dozen', title: 'A dozen', price: '₹110' },
  { value: 'crate', title: 'A crate of five dozen', price: '₹480' },
]

function FruitStall() {
  const [size, setSize] = useState('dozen')
  const [kept, setKept] = useState(false)
  return (
    <div>
      <svg aria-hidden="true" viewBox="0 0 960 64" preserveAspectRatio="none" className="block h-14 w-full">
        {Array.from({ length: 24 }, (_, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: the stripes never change
            key={i}
            d={`M${i * 40} 0h40v44a20 20 0 0 1-40 0Z`}
            className={i % 2 ? 'fill-muted' : 'fill-brand'}
          />
        ))}
      </svg>
      <div className="grid gap-x-14 gap-y-10 px-6 pt-10 pb-12 sm:px-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <h3 className="type-display max-w-[14ch] text-6xl">Nagpur oranges are in</h3>
          <p className="mt-5 max-w-[44ch] text-lg">
            They came on the night train and they are sweet this year. We open at seven and sell until the
            last crate is empty, which was four o’clock yesterday.
          </p>
          <p className="mt-5 text-muted-foreground">Stall 14, Crawford Market, by the clock tower gate</p>
        </div>
        <div>
          <p className="font-semibold" id="orange-size">
            We can keep some for you
          </p>
          <RadioGroup
            aria-labelledby="orange-size"
            className="mt-4"
            value={size}
            onValueChange={(v) => {
              setSize(v as string)
              setKept(false)
            }}
          >
            {ORANGES.map((o) => (
              <RadioCard key={o.value} value={o.value} title={o.title} aside={o.price} />
            ))}
          </RadioGroup>
          <Button size="lg" className="mt-4 w-full" onClick={() => setKept(true)}>
            Keep them until six
          </Button>
          <p className="mt-3 min-h-lh text-muted-foreground text-sm" aria-live="polite">
            {kept && 'Kept. Say your name at the stall and pay there.'}
          </p>
        </div>
      </div>
    </div>
  )
}

const PENS = [
  { name: 'Pool blue', fill: 'bg-brand' },
  { name: 'Ink', fill: 'bg-foreground' },
  { name: 'Sun', fill: 'bg-warning' },
  { name: 'Red', fill: 'bg-destructive' },
  { name: 'Nothing', fill: 'bg-card' },
]
/* A frog, one digit per square, each the number of a pen. */
const FROG = '4044440400000000010000100000000003333330000000004000000440044004'

function StickerMaker() {
  const [squares, setSquares] = useState(() => [...FROG].map(Number))
  const [pen, setPen] = useState('2')
  return (
    <div className="grid items-center gap-10 px-6 py-12 sm:px-10 md:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <h3 className="type-display text-5xl">Give the frog a hat</h3>
        <p className="mt-4 max-w-[40ch] text-lg">
          Pick a pen and press the squares. When you like it, print it as a sticker or let it jump in your
          next game.
        </p>
        <ToggleGroup
          aria-label="Pen"
          className="mt-6 flex-wrap"
          value={[pen]}
          onValueChange={([v]) => v && setPen(v)}
        >
          {PENS.map((p, i) => (
            <ToggleGroupItem key={p.name} value={String(i)}>
              <span className={cn('size-4 rounded-full border border-border-strong', p.fill)} />
              {p.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg">Print my sticker</Button>
          <Button size="lg" variant="outline" onClick={() => setSquares([...FROG].map(Number))}>
            Start again
          </Button>
        </div>
      </div>
      <fieldset className="grid grid-cols-8 gap-1 rounded-2xl bg-card p-4 shadow-md">
        <legend className="sr-only">Sticker, eight by eight squares</legend>
        {squares.map((s, i) => (
          // design-ok: a square of a drawing, coloured by its pen
          <button
            type="button"
            // biome-ignore lint/suspicious/noArrayIndexKey: a square is its place
            key={i}
            aria-label={`Row ${Math.floor(i / 8) + 1}, square ${(i % 8) + 1}: ${PENS[s]?.name}`}
            onClick={() => setSquares(squares.map((old, n) => (n === i ? Number(pen) : old)))}
            className={cn(
              'aspect-square rounded-xs shadow-[inset_0_0_0_1px_var(--border)] transition-transform duration-press active:scale-90',
              PENS[s]?.fill,
            )}
          />
        ))}
      </fieldset>
    </div>
  )
}

const PIECES = [
  { name: 'Reading chair', wood: 'Ash', year: 2025, wide: 620, seat: 420, high: 860 },
  { name: 'Hall bench', wood: 'Oak', year: 2024, wide: 1400, seat: 450, high: 450 },
  { name: 'Counter stool', wood: 'Ash', year: 2022, wide: 400, seat: 650, high: 740 },
]

/** The front of a piece, drawn from its real measurements in millimetres. */
function Elevation({ wide, seat, high }: { wide: number; seat: number; high: number }) {
  const left = 900 - wide / 2
  const right = 900 + wide / 2
  const floor = 1000
  return (
    <svg
      role="img"
      aria-label={`Front view, ${wide} millimetres wide and ${high} high`}
      viewBox="0 0 1800 1160"
      className="w-full fill-none stroke-foreground"
      strokeWidth="5"
    >
      <path d={`M60 ${floor}H1740`} className="stroke-border-strong" />
      <path d={`M${left} ${floor - seat}H${right}v36H${left}Z`} />
      <path d={`M${left + 14} ${floor - seat + 36}V${floor}h34V${floor - seat + 36}`} />
      <path d={`M${right - 14} ${floor - seat + 36}V${floor}h-34V${floor - seat + 36}`} />
      {high > seat && (
        <path
          d={`M${left + 14} ${floor - seat}V${floor - high}H${right - 14}V${floor - seat}M${left + 14} ${floor - high + 70}H${right - 14}`}
        />
      )}
      <g className="stroke-brand">
        <path d={`M${left} ${floor + 70}H${right}M${left} ${floor + 46}v48M${right} ${floor + 46}v48`} />
        <path
          d={`M${right + 90} ${floor}V${floor - high}M${right + 66} ${floor}h48M${right + 66} ${floor - high}h48`}
        />
      </g>
      <g className="fill-brand-text stroke-none tabular-nums" fontSize="44">
        <text x="900" y={floor + 134} textAnchor="middle">
          {wide}
        </text>
        <text x={right + 130} y={floor - high / 2 + 16}>
          {high}
        </text>
      </g>
    </svg>
  )
}

function Workshop() {
  const [shown, setShown] = useState(PIECES[0] as (typeof PIECES)[number])
  return (
    <div className="grid gap-x-16 gap-y-12 px-6 py-14 sm:px-12 md:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="flex flex-col justify-between gap-12">
        <h3 className="type-display text-4xl">Furniture for rooms where people are quiet</h3>
        <ul className="divide-y border-y">
          {PIECES.map((p) => (
            <li key={p.name}>
              {/* design-ok: a whole row of an index, marked by its underline */}
              <button
                type="button"
                aria-pressed={p === shown}
                onClick={() => setShown(p)}
                className="flex w-full items-baseline justify-between gap-4 py-3 text-left text-muted-foreground hover:text-foreground aria-pressed:text-foreground"
              >
                <span
                  className={
                    p === shown ? 'underline decoration-2 decoration-brand underline-offset-6' : undefined
                  }
                >
                  {p.name}
                </span>
                <span className="text-sm tabular-nums">
                  {p.wood}, {p.year}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Elevation wide={shown.wide} seat={shown.seat} high={shown.high} />
    </div>
  )
}

export const screens: Record<string, ComponentType> = {
  primer: Domains,
  chalkline: Queues,
  folio: Lesson,
  enamel: Fair,
  lino: Plants,
  nightshift: Game,
  assay: BloodTest,
  awning: FruitStall,
  decal: StickerMaker,
  plumb: Workshop,
}
