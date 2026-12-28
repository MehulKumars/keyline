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
          <ToggleGroupItem value="all" className="flex-auto">
            All
          </ToggleGroupItem>
          <ToggleGroupItem value="trouble" className="flex-auto">
            Needs a look
          </ToggleGroupItem>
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

export const screens: Record<string, ComponentType> = {
  primer: Domains,
  chalkline: Queues,
  folio: Lesson,
  enamel: Fair,
  lino: Plants,
  nightshift: Game,
}
