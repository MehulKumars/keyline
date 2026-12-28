'use client'

import {
  CheckIcon,
  ImagesIcon,
  MagnifyingGlassIcon,
  ShareNetworkIcon,
  TagIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react'
import { type ReactNode, useDeferredValue, useRef, useState } from 'react'
import { type PhoneFrameRef, PhoneStage } from '@/components/blocks/phone-stage'
import { NoResultsArt } from '@/components/illustrations/no-results'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import { Toggle } from '@/components/ui/toggle'
import { cn } from '@/lib/cn'

export interface Shot {
  id: string
  title: string
  tag: string
  when: string
  /** What was read in the picture. Search looks here too. */
  words: string[]
  picture: ReactNode
}

/** One screenshot, drawn: 90 by 160 units. Use an img in your product. */
function Sheet({ children, tone = 'fill-card' }: { children: ReactNode; tone?: string }) {
  return (
    <svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMin slice" aria-hidden className="size-full">
      <rect width="90" height="160" className={tone} />
      {children}
    </svg>
  )
}

const Text = ({
  x = 8,
  y,
  size = 6,
  className = 'fill-foreground',
  end,
  children,
}: {
  x?: number
  y: number
  size?: number
  className?: string
  end?: boolean
  children: ReactNode
}) => (
  <text x={x} y={y} fontSize={size} textAnchor={end ? 'end' : 'start'} className={className}>
    {children}
  </text>
)
const strong = 'fill-foreground font-semibold'
const quiet = 'fill-muted-foreground'

function Pass({ from, to, seat }: { from: string; to: string; seat: string }) {
  return (
    <Sheet tone="fill-brand">
      <rect x="7" y="18" width="76" height="124" rx="6" className="fill-card" />
      <Text x={14} y={42} size={15} className={strong}>
        {from}
      </Text>
      <Text x={76} y={42} size={15} className={strong} end>
        {to}
      </Text>
      <path d="M14 51h62" className="stroke-border-strong" strokeDasharray="2 2" />
      <Text x={14} y={63} className={quiet}>
        Seat
      </Text>
      <Text x={14} y={76} size={12} className={strong}>
        {seat}
      </Text>
      <Text x={52} y={63} className={quiet}>
        Gate
      </Text>
      <Text x={52} y={76} size={12} className={strong}>
        B7
      </Text>
      {[3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 4, 1, 2, 1, 3].map((w, i, all) => (
        <rect
          key={i}
          x={14 + all.slice(0, i).reduce((sum, n) => sum + n + 1.7, 0)}
          y="96"
          width={w}
          height="34"
          className="fill-foreground"
        />
      ))}
    </Sheet>
  )
}

function Rows({ title, rows, mark }: { title: string; rows: [string, string][]; mark?: number }) {
  return (
    <Sheet>
      <Text y={22} size={9} className={strong}>
        {title}
      </Text>
      {rows.map(([a, b], i) => (
        <g key={a}>
          {i === mark && (
            <rect x="4" y={30 + i * 17} width="82" height="16" rx="3" className="fill-brand-soft" />
          )}
          <Text y={40.5 + i * 17} className={strong}>
            {a}
          </Text>
          <Text x={82} y={40.5 + i * 17} className={quiet} end>
            {b}
          </Text>
        </g>
      ))}
    </Sheet>
  )
}

function Way() {
  return (
    <Sheet tone="fill-sunken">
      <path d="M0 96C22 84 34 112 58 100S82 78 90 82v78H0Z" className="fill-brand-soft" />
      <g className="fill-none stroke-card" strokeWidth="5">
        <path d="M-4 40 94 22M24-4 38 96M70-4 62 96M-4 74 94 60" />
      </g>
      <path
        d="M27 18 33 69 64 64 61 126"
        className="fill-none stroke-brand"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="18" r="4" className="fill-card stroke-brand" strokeWidth="2.4" />
      <path d="M61 130c-9-9-9-20 0-20s9 11 0 20Z" className="fill-destructive" />
      <rect x="6" y="136" width="78" height="17" rx="4" className="fill-card" />
      <Text x={12} y={147} className={strong}>
        Ferry, 38 min
      </Text>
    </Sheet>
  )
}

function Recipe({
  title,
  lines,
  bowl = 'fill-warning',
}: {
  title: string[]
  lines: string[]
  bowl?: string
}) {
  return (
    <Sheet>
      <rect width="90" height="66" className="fill-muted" />
      <circle cx="45" cy="35" r="25" className="fill-card" />
      <circle cx="45" cy="35" r="19" className={bowl} />
      <g className="fill-card opacity-60">
        <circle cx="39" cy="29" r="3.4" />
        <circle cx="51" cy="32" r="4" />
        <circle cx="42" cy="42" r="4.4" />
        <circle cx="54" cy="43" r="2.6" />
      </g>
      {title.map((t, i) => (
        <Text key={t} y={81 + i * 10} size={9} className={strong}>
          {t}
        </Text>
      ))}
      {lines.map((t, i) => (
        <Text key={t} y={86 + title.length * 10 + i * 9} className={quiet}>
          {t}
        </Text>
      ))}
    </Sheet>
  )
}

function Receipt({ shop, rows, total }: { shop: string; rows: [string, string][]; total: string }) {
  return (
    <Sheet tone="fill-muted">
      <path
        d={`M10 14H80V138${Array.from({ length: 10 }, (_, i) => `l-3.5 ${i % 2 ? 4 : -4}l-3.5 ${i % 2 ? -4 : 4}`).join('')}Z`}
        className="fill-card"
      />
      <Text x={17} y={32} size={8} className={strong}>
        {shop}
      </Text>
      {rows.map(([a, b], i) => (
        <g key={a}>
          <Text x={17} y={52 + i * 11}>
            {a}
          </Text>
          <Text x={73} y={52 + i * 11} end>
            {b}
          </Text>
        </g>
      ))}
      <path d="M17 97h56" className="stroke-foreground" strokeWidth="0.8" />
      <Text x={17} y={112} size={8} className={strong}>
        Total
      </Text>
      <Text x={73} y={112} size={8} className={strong} end>
        {total}
      </Text>
    </Sheet>
  )
}

function Code({ title, code, note }: { title: string; code: string; note: string }) {
  return (
    <Sheet tone="fill-foreground">
      <Text y={56} size={7} className="fill-background">
        {title}
      </Text>
      <Text y={78} size={15} className="fill-background font-semibold">
        {code}
      </Text>
      <Text y={94} className="fill-background opacity-75">
        {note}
      </Text>
    </Sheet>
  )
}

function Chat({ lines }: { lines: [me: boolean, text: string][] }) {
  return (
    <Sheet tone="fill-sunken">
      {lines.map(([me, text], i) => {
        const w = text.length * 2.95 + 11
        return (
          <g key={text}>
            <rect
              x={me ? 84 - w : 6}
              y={20 + i * 19}
              width={w}
              height="15"
              rx="6"
              className={me ? 'fill-brand' : 'fill-card'}
            />
            <Text
              x={me ? 84 - w + 5 : 11}
              y={29.5 + i * 19}
              className={me ? 'fill-brand-foreground' : 'fill-foreground'}
            >
              {text}
            </Text>
          </g>
        )
      })}
    </Sheet>
  )
}

function Shop({ name, price, children }: { name: string; price: string; children: ReactNode }) {
  return (
    <Sheet>
      <rect width="90" height="104" className="fill-brand-soft" />
      {children}
      <Text y={121} size={8} className={strong}>
        {name}
      </Text>
      <Text y={134} size={8}>
        {price}
      </Text>
    </Sheet>
  )
}

/** Everything the app shows. Replace the pictures and words, the screens stay. */
export const screenshotsContent = {
  name: 'Magpie',
  total: 1204,
  shots: [
    {
      id: 'pass',
      title: 'Flight to Oslo',
      tag: 'Travel',
      when: 'Yesterday',
      words: ['boarding pass', 'gate B7', 'seat 14A', 'LIS', 'OSL'],
      picture: <Pass from="LIS" to="OSL" seat="14A" />,
    },
    {
      id: 'train',
      title: 'Night train',
      tag: 'Travel',
      when: 'Tuesday',
      words: ['platform', 'sleeper', 'departs 22:41'],
      picture: (
        <Rows
          title="Night train"
          mark={1}
          rows={[
            ['19:12', 'Platform 4'],
            ['22:41', 'Platform 9'],
            ['23:58', 'Platform 4'],
            ['05:20', 'Platform 1'],
            ['06:44', 'Platform 9'],
            ['07:15', 'Platform 2'],
          ]}
        />
      ),
    },
    {
      id: 'map',
      title: 'Way to the cabin',
      tag: 'Travel',
      when: '14 December',
      words: ['ferry', 'parking', 'road 23'],
      picture: <Way />,
    },
    {
      id: 'rain',
      title: 'Weather for the walk',
      tag: 'Travel',
      when: '12 December',
      words: ['rain', 'wind', '3 degrees'],
      picture: (
        <Rows
          title="Saturday"
          mark={3}
          rows={[
            ['08:00', '1°, dry'],
            ['10:00', '2°, dry'],
            ['12:00', '3°, wind'],
            ['14:00', '3°, rain'],
            ['16:00', '2°, rain'],
            ['18:00', '0°, snow'],
          ]}
        />
      ),
    },
    {
      id: 'cake',
      title: 'Plum cake',
      tag: 'Recipes',
      when: 'Sunday',
      words: ['plums', 'flour', 'butter', 'oven 180'],
      picture: (
        <Recipe
          title={['Plum cake']}
          bowl="fill-chart-4"
          lines={['12 plums', '250 g flour', '120 g butter', 'Oven 180°, 40 min']}
        />
      ),
    },
    {
      id: 'dal',
      title: 'Dal for six',
      tag: 'Recipes',
      when: '9 December',
      words: ['lentils', 'cumin', 'onion', 'pan'],
      picture: (
        <Recipe
          title={['Dal for six']}
          lines={['500 g red lentils', '2 onions', 'Cumin, turmeric', 'Lemon at the end']}
        />
      ),
    },
    {
      id: 'bread',
      title: 'Flatbread, no yeast',
      tag: 'Recipes',
      when: '2 December',
      words: ['flour', 'yoghurt', 'pan'],
      picture: (
        <Recipe
          title={['Flatbread,', 'no yeast']}
          bowl="fill-chart-3"
          lines={['300 g flour', '200 g yoghurt', 'Hot, dry pan']}
        />
      ),
    },
    {
      id: 'soup',
      title: 'Leek soup',
      tag: 'Recipes',
      when: '28 November',
      words: ['leek', 'potato', 'stock'],
      picture: (
        <Recipe title={['Leek soup']} bowl="fill-success" lines={['4 leeks', '3 potatoes', '1 l stock']} />
      ),
    },
    {
      id: 'wifi',
      title: 'Cabin wifi',
      tag: 'Codes',
      when: '14 December',
      words: ['wifi', 'network', 'password'],
      picture: <Code title="Wifi password" code="otter-41" note="Network: Skogen" />,
    },
    {
      id: 'door',
      title: 'Back gate',
      tag: 'Codes',
      when: '14 December',
      words: ['door', 'gate', 'code'],
      picture: <Code title="Gate code" code="7 3 0 6" note="Then press the bell" />,
    },
    {
      id: 'chat',
      title: 'Nadia’s new address',
      tag: 'Codes',
      when: '6 December',
      words: ['address', 'Elm Street 12', 'third bell'],
      picture: (
        <Chat
          lines={[
            [true, 'Where do you live now?'],
            [false, 'Elm Street 12'],
            [false, 'Third bell from the top'],
            [true, 'See you at eight'],
            [false, 'Bring a chair!'],
          ]}
        />
      ),
    },
    {
      id: 'bike',
      title: 'Bike repair',
      tag: 'Receipts',
      when: '11 December',
      words: ['chain', 'brake pads', 'total 64.50', 'warranty'],
      picture: (
        <Receipt
          shop="Spoke & Co"
          total="64.50"
          rows={[
            ['Chain', '28.00'],
            ['Brake pads', '16.50'],
            ['Work', '20.00'],
          ]}
        />
      ),
    },
    {
      id: 'boots',
      title: 'Winter boots',
      tag: 'Receipts',
      when: '30 November',
      words: ['size 41', 'return by 14 January', 'total 139.00'],
      picture: (
        <Receipt
          shop="Nordfot"
          total="139.00"
          rows={[
            ['Boots, 41', '129.00'],
            ['Wax', '10.00'],
            ['Back until', '14 Jan'],
          ]}
        />
      ),
    },
    {
      id: 'lamp',
      title: 'Green desk lamp',
      tag: 'Wishes',
      when: '4 December',
      words: ['lamp', 'price 48.00'],
      picture: (
        <Shop name="Desk lamp" price="48.00">
          <path
            d="M24 90h34M41 90V52L60 36"
            className="fill-none stroke-foreground"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path d="m46 26 27 19-9 9-27-17Z" className="fill-success" />
        </Shop>
      ),
    },
    {
      id: 'kettle',
      title: 'Enamel kettle',
      tag: 'Wishes',
      when: '21 November',
      words: ['kettle', 'price 36.00', 'blue'],
      picture: (
        <Shop name="Enamel kettle" price="36.00">
          <path d="M27 46c0-28 36-28 36 0" className="fill-none stroke-foreground" strokeWidth="3" />
          <path d="M24 84c-2-24 6-36 21-36s23 12 21 36Zm42-22 12-9-3 16-10 5Z" className="fill-brand" />
        </Shop>
      ),
    },
  ] as Shot[],
  /** Words that belong together. A search for the first also looks for the others. */
  related: {
    food: ['recipes', 'flour', 'oven', 'lentils', 'stock'],
    baking: ['flour', 'oven', 'butter', 'yoghurt'],
    trip: ['travel', 'boarding pass', 'ferry', 'platform', 'wifi'],
    holiday: ['travel', 'boarding pass', 'ferry', 'wifi'],
    internet: ['wifi', 'password', 'network'],
    money: ['receipts', 'total', 'price', 'warranty'],
    key: ['code', 'gate', 'door', 'password'],
    winter: ['boots', 'snow', 'rain'],
  } as Record<string, string[]>,
}

type Content = typeof screenshotsContent

interface Found {
  shot: Shot
  /** Why it is here, in words. */
  why: string
  direct: boolean
}

function find(shots: Shot[], text: string, related: string[]): Found[] {
  const want = text.trim().toLowerCase()
  if (!want) return []
  const hit = (shot: Shot, word: string) => {
    if (shot.title.toLowerCase().includes(word)) return 'In the name'
    const read = shot.words.find((w) => w.toLowerCase().includes(word))
    if (read) return `Reads “${read}”`
    return shot.tag.toLowerCase().startsWith(word) ? `Tagged ${shot.tag}` : undefined
  }
  return shots
    .flatMap((shot): Found[] => {
      const why = hit(shot, want)
      if (why) return [{ shot, why, direct: true }]
      const near = related.map((word) => hit(shot, word)).find(Boolean)
      return near ? [{ shot, why: near, direct: false }] : []
    })
    .sort((a, b) => Number(b.direct) - Number(a.direct))
}

/** A tap opens, a long press starts choosing, as in the gallery people already have. */
function Tile({
  shot,
  choosing,
  chosen,
  onOpen,
  onChoose,
  className,
}: {
  shot: Shot
  choosing: boolean
  chosen: boolean
  onOpen: () => void
  onChoose: () => void
  className?: string
}) {
  const held = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const stop = () => clearTimeout(timer.current)
  return (
    // design-ok: the picture is the button
    <button
      type="button"
      aria-pressed={choosing ? chosen : undefined}
      aria-label={shot.title}
      onPointerDown={() => {
        held.current = false
        if (choosing) return
        timer.current = setTimeout(() => {
          held.current = true
          onChoose()
        }, 450)
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => {
        if (held.current) held.current = false
        else if (choosing) onChoose()
        else onOpen()
      }}
      className={cn(
        'pressable image-edge relative block touch-manipulation select-none overflow-hidden rounded-lg',
        className,
      )}
    >
      {shot.picture}
      {choosing && (
        <span
          aria-hidden
          className={cn(
            'absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-full border-2 border-foreground bg-background text-brand-foreground',
            chosen && 'border-background bg-brand',
          )}
        >
          {chosen && <CheckIcon weight="bold" className="size-3.5" />}
        </span>
      )}
      {chosen && <span aria-hidden className="absolute inset-0 rounded-lg border-3 border-brand" />}
    </button>
  )
}

export interface PhoneScreenshotsProps {
  content?: Content
  state?: 'ready' | 'loading' | 'empty'
  /** What is typed in the search box at the start. */
  search?: string
  /** Ids of pictures that are chosen at the start. */
  chosen?: string[]
  /** The box the drawers open in. Leave it out to use the window. */
  frame?: PhoneFrameRef
  className?: string
}

/** A gallery that finds pictures by the words in them. Fills its parent. */
export function PhoneScreenshots({
  content = screenshotsContent,
  state = 'ready',
  search = '',
  chosen: startChosen = [],
  frame,
  className,
}: PhoneScreenshotsProps) {
  const [shots, setShots] = useState(state === 'empty' ? [] : content.shots)
  const [text, setText] = useState(search)
  const [without, setWithout] = useState<string[]>([])
  const [choosing, setChoosing] = useState(startChosen.length > 0)
  const [chosen, setChosen] = useState(startChosen)
  const [open, setOpen] = useState(false)
  const [shot, setShot] = useState<Shot>()
  const [tagging, setTagging] = useState(false)
  const [undo, setUndo] = useState<{ shots: Shot[]; text: string }>()

  const query = useDeferredValue(text)
  const near = content.related[query.trim().toLowerCase()] ?? []
  const found = find(
    shots,
    query,
    near.filter((w) => !without.includes(w)),
  )
  const tags = [...new Set(shots.map((s) => s.tag))]
  const some = (n: number) => (n === 1 ? '1 picture' : `${n} pictures`)

  const choose = (id: string) => {
    setChoosing(true)
    setUndo(undefined)
    setChosen((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  }
  const done = () => {
    setChoosing(false)
    setChosen([])
  }
  const change = (next: Shot[], message: string) => {
    setUndo({ shots, text: message })
    setShots(next)
    setTagging(false)
    done()
  }
  const tile = (s: Shot, size: string) => (
    <Tile
      shot={s}
      choosing={choosing}
      chosen={chosen.includes(s.id)}
      onChoose={() => choose(s.id)}
      onOpen={() => {
        setShot(s)
        setOpen(true)
      }}
      className={size}
    />
  )

  return (
    <div
      data-slot="phone-screenshots"
      className={cn('flex h-full min-h-0 flex-col bg-background', className)}
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
        <header className="flex min-h-control-lg items-center justify-between gap-3 px-5 pb-4">
          <h1 className="type-display min-w-0 truncate text-3xl">
            {choosing ? `${chosen.length} chosen` : text ? 'Search' : content.name}
          </h1>
          {shots.length > 0 && state !== 'loading' && (
            <Button variant="secondary" size="sm" onClick={() => (choosing ? done() : setChoosing(true))}>
              {choosing ? 'Done' : 'Choose'}
            </Button>
          )}
        </header>

        {state === 'loading' ? (
          <div className="px-5" aria-busy="true">
            <Progress label="Reading your pictures" value={214} max={content.total} />
            <p className="pt-3 text-muted-foreground text-sm">
              214 of {content.total.toLocaleString('en')} so far, newest first. It happens on this phone and
              goes on while you do something else.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-6">
              {shots.slice(0, 5).map((s) => (
                <div key={s.id} className="image-edge aspect-9/14 overflow-hidden rounded-lg">
                  {s.picture}
                </div>
              ))}
              {['a', 'b', 'c', 'd'].map((id) => (
                <div key={id} className="aspect-9/14 rounded-lg border border-input border-dashed" />
              ))}
            </div>
          </div>
        ) : shots.length === 0 ? (
          <Empty className="pt-20">
            <EmptyMedia>
              <ImagesIcon />
            </EmptyMedia>
            <EmptyTitle as="h2">No screenshots yet</EmptyTitle>
            <EmptyDescription>
              Take one, or let {content.name} look at those already on this phone. The words in them are read
              here and sent nowhere.
            </EmptyDescription>
            <EmptyActions>
              <Button size="lg" onClick={() => setShots(content.shots)}>
                Look at my pictures
              </Button>
            </EmptyActions>
          </Empty>
        ) : query.trim() ? (
          <div className="px-5">
            {near.length > 0 && (
              // biome-ignore lint/a11y/useSemanticElements: a fieldset would add its own box
              <div role="group" aria-label="Related words" className="pb-4">
                <p className="pb-2 text-muted-foreground text-sm">Also looking for</p>
                <div className="flex flex-wrap gap-2">
                  {near.map((word) => (
                    <Toggle
                      key={word}
                      pressed={!without.includes(word)}
                      onPressedChange={(on) =>
                        setWithout((now) => (on ? now.filter((w) => w !== word) : [...now, word]))
                      }
                      className="hit-area rounded-full border border-input data-pressed:border-brand-line"
                    >
                      {word}
                    </Toggle>
                  ))}
                </div>
              </div>
            )}
            <p role="status" className={cn('pb-3 text-sm', found.length === 0 && 'sr-only')}>
              {found.length ? `${some(found.length)} for “${query.trim()}”` : `Nothing for “${query.trim()}”`}
            </p>
            {found.length > 0 ? (
              <ul className="grid grid-cols-2 gap-x-3 gap-y-5">
                {found.map(({ shot: s, why }) => (
                  <li key={s.id} className="min-w-0">
                    {tile(s, 'aspect-4/5 w-full')}
                    <p className="truncate pt-2 font-medium text-sm">{s.title}</p>
                    <p className="truncate text-muted-foreground text-sm">{why}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty className="px-0 pt-8">
                <NoResultsArt className="mb-2 w-36" />
                <EmptyTitle as="h2" className="line-clamp-3">
                  No picture says “{query.trim()}”
                </EmptyTitle>
                <EmptyDescription>
                  Try a word you remember seeing in it, or what it was about. These are in your pictures:
                </EmptyDescription>
                <EmptyActions>
                  {Object.keys(content.related)
                    .slice(0, 4)
                    .map((word) => (
                      <Button key={word} variant="secondary" size="sm" onClick={() => setText(word)}>
                        {word}
                      </Button>
                    ))}
                </EmptyActions>
              </Empty>
            )}
          </div>
        ) : (
          tags.map((tag) => {
            const group = shots.filter((s) => s.tag === tag)
            return (
              <section key={tag} aria-label={tag} className="pb-6">
                <div className="flex items-center justify-between gap-3 px-5 pb-2">
                  <h2 className="font-semibold text-base">{tag}</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Show all of ${tag}`}
                    className="-mr-2.5 text-muted-foreground tabular-nums"
                    onClick={() => setText(tag)}
                  >
                    All {group.length}
                  </Button>
                </div>
                <ul className="flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 no-scrollbar">
                  {group.map((s) => (
                    <li key={s.id} className="shrink-0 snap-start">
                      {tile(s, 'h-44 w-26')}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })
        )}
      </div>

      <div className="shrink-0 border-t bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p role="status" className="sr-only">
          {undo?.text}
        </p>
        {choosing ? (
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="secondary"
              size="lg"
              className="px-2"
              disabled={!chosen.length}
              onClick={() => setTagging(true)}
            >
              <TagIcon /> Tag
            </Button>
            <Button variant="secondary" size="lg" className="px-2" disabled={!chosen.length} onClick={done}>
              <ShareNetworkIcon /> Share
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="px-2 text-destructive-text"
              disabled={!chosen.length}
              onClick={() =>
                change(
                  shots.filter((s) => !chosen.includes(s.id)),
                  `${some(chosen.length)} deleted`,
                )
              }
            >
              <TrashIcon /> Delete
            </Button>
          </div>
        ) : undo ? (
          <div className="flex h-control-lg items-center gap-1">
            <p className="min-w-0 flex-1 truncate font-medium">{undo.text}</p>
            <Button
              variant="soft"
              onClick={() => {
                setShots(undo.shots)
                setUndo(undefined)
              }}
            >
              Undo
            </Button>
            <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setUndo(undefined)}>
              <XIcon />
            </Button>
          </div>
        ) : (
          <InputGroup className="h-control-lg rounded-lg">
            <InputGroupAddon>
              <MagnifyingGlassIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              inputMode="search"
              enterKeyHint="search"
              aria-label="Search your pictures"
              placeholder="A word in it, or what it is about"
              value={text}
              disabled={shots.length === 0}
              onValueChange={(next) => {
                setText(next)
                setWithout([])
              }}
            />
            {text && (
              <InputGroupButton size="icon-sm" aria-label="Clear the search" onClick={() => setText('')}>
                <XIcon />
              </InputGroupButton>
            )}
          </InputGroup>
        )}
      </div>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent container={frame} className="max-h-[calc(100%-2rem)]">
          <DrawerHeader>
            <DrawerTitle>{shot?.title}</DrawerTitle>
            <DrawerDescription>
              {shot?.when}, in {shot?.tag}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div className="image-edge mx-auto aspect-9/16 h-90 overflow-hidden rounded-lg">
              {shot?.picture}
            </div>
            <div className="flex items-center justify-between gap-3 pt-5">
              <h3 className="font-semibold text-base">Words in the picture</h3>
              <CopyButton value={shot?.words.join('\n') ?? ''} label="Copy the words" />
            </div>
            <p className="pb-2">{shot?.words.join(', ')}</p>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <Drawer open={tagging} onOpenChange={setTagging}>
        <DrawerContent container={frame} className="max-h-[calc(100%-2rem)]">
          <DrawerHeader>
            <DrawerTitle>Move {some(chosen.length)} to</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <ul className="divide-y divide-border">
              {tags.map((tag) => (
                <li key={tag}>
                  {/* design-ok: a row of a list */}
                  <button
                    type="button"
                    className="flex min-h-13 w-full items-center justify-between gap-3 text-left"
                    onClick={() =>
                      change(
                        shots.map((s) => (chosen.includes(s.id) ? { ...s, tag } : s)),
                        `${some(chosen.length)} moved to ${tag}`,
                      )
                    }
                  >
                    {tag}
                    <span className="text-muted-foreground text-sm tabular-nums">
                      {shots.filter((s) => s.tag === tag).length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

/** Three moments of the app next to each other. Each one works. */
export function PhoneScreenshotsScreens() {
  return (
    <PhoneStage
      screens={[
        { label: 'All pictures, by what they are', render: (f) => <PhoneScreenshots frame={f} /> },
        {
          label: 'A search that knows related words',
          render: (f) => <PhoneScreenshots frame={f} search="trip" />,
        },
        {
          label: 'Several chosen at once',
          render: (f) => <PhoneScreenshots frame={f} chosen={['train', 'cake', 'bread']} />,
        },
      ]}
    />
  )
}
