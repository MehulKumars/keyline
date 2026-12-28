'use client'

import {
  CaretLeftIcon,
  CheckIcon,
  ClockIcon,
  ForkKnifeIcon,
  type Icon,
  MapPinIcon,
  PlusIcon,
  ShoppingBagIcon,
  UserIcon,
} from '@phosphor-icons/react'
import { type FormEvent, type ReactNode, type RefObject, useRef, useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/cn'

interface Dish {
  id: string
  /** What is wanted: "Something green". */
  wish: string
  /** Who brings it, and what. Empty while nobody has said yes. */
  who?: string
  what?: string
}

interface Dinner {
  id: string
  title: string
  when: string
  time: string
  where: string
  note?: string
  dishes: Dish[]
}

interface ShoppingItem {
  id: string
  name: string
  /** The dish it is for. */
  dish: string
  bought: boolean
}

/** Everything the app shows. Replace this object, the screens stay. */
export const phoneContent = {
  name: 'Longtable',
  you: 'Mila Jansen',
  dinners: [
    {
      id: 'd1',
      title: 'Supper at Jonas’s',
      when: 'Saturday',
      time: '19:00',
      where: 'Kastanienallee 8, third floor',
      note: 'Bring slippers, the floor is cold.',
      dishes: [
        { id: 'a', wish: 'Main', who: 'Jonas Weber', what: 'Baked aubergines' },
        { id: 'b', wish: 'Bread', who: 'Amara Diallo', what: 'Two loaves of rye' },
        { id: 'c', wish: 'Something green' },
        { id: 'd', wish: 'Starter', who: 'Mila Jansen', what: 'Leek tart' },
        { id: 'e', wish: 'Dessert' },
        { id: 'f', wish: 'Wine', who: 'Pavel Novak', what: 'Three bottles of red' },
      ],
    },
    {
      id: 'd2',
      title: 'New year leftovers',
      when: '2 January',
      time: '13:00',
      where: 'Amara’s garden house',
      dishes: [
        { id: 'a', wish: 'Whatever is left', who: 'Amara Diallo', what: 'Half a ham' },
        { id: 'b', wish: 'Soup' },
        { id: 'c', wish: 'Bread' },
        { id: 'd', wish: 'Something sweet' },
      ],
    },
  ] as Dinner[],
  shopping: [
    { id: 's1', name: 'Leeks, 4 big ones', dish: 'Leek tart', bought: true },
    { id: 's2', name: 'Puff pastry', dish: 'Leek tart', bought: false },
    { id: 's3', name: 'Gruyère, 150 g', dish: 'Leek tart', bought: false },
    { id: 's4', name: 'Eggs', dish: 'Leek tart', bought: false },
  ] as ShoppingItem[],
  /** Ideas for a wish, with what to buy for each. */
  ideas: {
    'Something green': [
      { name: 'Fennel and orange salad', buy: ['Fennel, 2', 'Oranges, 3', 'Black olives'] },
      { name: 'Green beans with almonds', buy: ['Green beans, 500 g', 'Almonds'] },
    ],
    Dessert: [
      { name: 'Pears in red wine', buy: ['Pears, 6', 'Red wine', 'Star anise'] },
      { name: 'Chocolate cake', buy: ['Dark chocolate, 200 g', 'Butter'] },
    ],
  } as Record<string, { name: string; buy: string[] }[]>,
}

type Tab = 'dinners' | 'shopping' | 'you'

/** What the screens share, so an answer on one shows on the others. */
function useApp(content: typeof phoneContent) {
  const [dinners, setDinners] = useState(content.dinners)
  const [shopping, setShopping] = useState(content.shopping)
  // Here and not in the screen, which leaves the page when the tab changes.
  const [eat, setEat] = useState<Record<string, boolean>>({ 'No meat': true })
  return {
    content,
    dinners,
    shopping,
    eat,
    setEat,
    bring: (dinner: string, dish: string, what: string, buy: string[]) => {
      setDinners((now) =>
        now.map((d) =>
          d.id !== dinner
            ? d
            : { ...d, dishes: d.dishes.map((x) => (x.id === dish ? { ...x, who: content.you, what } : x)) },
        ),
      )
      setShopping((now) => [
        ...now,
        ...buy.map((name) => ({ id: `${dish}-${name}`, name, dish: what, bought: false })),
      ])
    },
    release: (dinner: string, dish: Dish) => {
      setDinners((now) =>
        now.map((d) =>
          d.id !== dinner
            ? d
            : { ...d, dishes: d.dishes.map((x) => (x.id === dish.id ? { id: x.id, wish: x.wish } : x)) },
        ),
      )
      setShopping((now) => now.filter((s) => s.dish !== dish.what))
    },
    /** Sets an empty table and returns its id, so it can be opened at once. */
    plan: () => {
      const id = `${Date.now()}`
      const dishes = ['Main', 'Something green', 'Dessert'].map((wish) => ({ id: wish, wish }))
      setDinners((now) => [
        ...now,
        { id, title: 'New dinner', when: 'No day yet', time: '19:00', where: 'At your place', dishes },
      ])
      return id
    },
    toggle: (id: string) =>
      setShopping((now) => now.map((s) => (s.id === id ? { ...s, bought: !s.bought } : s))),
    add: (name: string) =>
      setShopping((now) => [...now, { id: `${Date.now()}`, name, dish: 'Also needed', bought: false }]),
  }
}
type App = ReturnType<typeof useApp>

const missing = (dinner: Dinner) => dinner.dishes.filter((d) => !d.who).length
const lacks = (n: number) =>
  n === 0 ? 'The table is full' : n === 1 ? '1 dish is missing' : `${n} dishes are missing`

/** The table from above, one plate per dish. A face brings it, an empty plate waits. */
function Table({ dinner, onPick }: { dinner: Dinner; onPick?: (dish: Dish) => void }) {
  const gap = missing(dinner)
  return (
    <div className="relative mx-auto aspect-square w-full max-w-64">
      <div className="absolute inset-[13%] grid place-items-center rounded-full bg-card text-center text-card-foreground shadow-sm">
        <p className="grid text-sm">
          <span className="type-display text-4xl">{gap || dinner.dishes.length}</span>
          {gap ? 'to go' : 'dishes'}
        </p>
      </div>
      <ul>
        {dinner.dishes.map((dish, i) => {
          const angle = (i / dinner.dishes.length) * 2 * Math.PI - Math.PI / 2
          const place = {
            left: `${50 + 43 * Math.cos(angle)}%`,
            top: `${50 + 43 * Math.sin(angle)}%`,
          }
          return (
            <li key={dish.id} className="absolute -translate-1/2" style={place}>
              {dish.who ? (
                <Avatar name={dish.who} size="md" className="ring-3 ring-card" />
              ) : onPick ? (
                <Button
                  size="icon"
                  variant="outline"
                  aria-label={`Bring ${dish.wish.toLowerCase()}`}
                  className="size-10 rounded-full border-input border-dashed text-brand-text"
                  onClick={() => onPick(dish)}
                >
                  <PlusIcon weight="bold" />
                </Button>
              ) : (
                <span className="block size-10 rounded-full border-2 border-input border-dashed bg-background" />
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Screen({ title, back, children }: { title?: string; back?: () => void; children: ReactNode }) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col transition-opacity duration-base ease-out starting:opacity-0">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6 @3xl:pt-10 @3xl:pb-12">
        <div className="mx-auto max-w-xl">
          {back && (
            <Button variant="ghost" size="sm" className="-ml-2.5 mb-2" onClick={back}>
              <CaretLeftIcon weight="bold" /> Dinners
            </Button>
          )}
          {title && <h1 className="type-display pb-5 text-3xl">{title}</h1>}
          {children}
        </div>
      </div>
    </div>
  )
}

function Dinners({ app, onOpen }: { app: App; onOpen: (id: string) => void }) {
  const [next, ...later] = app.dinners
  if (!next)
    return (
      <Screen title="Dinners">
        <Empty className="px-0">
          <EmptyTitle as="h2">No dinner planned</EmptyTitle>
          <EmptyDescription>Pick a day and invite people. Everyone says what they bring.</EmptyDescription>
          <EmptyActions>
            <Button size="lg" onClick={() => onOpen(app.plan())}>
              Plan a dinner
            </Button>
          </EmptyActions>
        </Empty>
      </Screen>
    )
  return (
    <Screen title="Dinners">
      {/* design-ok: the whole card opens the dinner */}
      <button
        type="button"
        onClick={() => onOpen(next.id)}
        className="pressable grid w-full gap-5 rounded-2xl bg-brand-soft p-5 pt-6 text-left @3xl:grid-cols-[14rem_minmax(0,1fr)] @3xl:items-center @3xl:gap-8 @3xl:p-6"
      >
        <Table dinner={next} />
        <span className="grid gap-1">
          <span className="font-semibold text-xl">{next.title}</span>
          <span className="flex items-baseline justify-between gap-3 text-sm @3xl:grid @3xl:gap-1">
            {next.when}, {next.time}
            <span className="font-medium text-brand-text">{lacks(missing(next))}</span>
          </span>
        </span>
      </button>
      {later.length > 0 && (
        <section aria-label="Later" className="pt-7">
          <h2 className="pb-1 font-semibold text-base">Later</h2>
          <ul className="divide-y divide-border">
            {later.map((d) => (
              <li key={d.id}>
                {/* design-ok: a row of a list */}
                <button
                  type="button"
                  onClick={() => onOpen(d.id)}
                  className="flex w-full items-center gap-4 py-4 text-left"
                >
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate font-medium">{d.title}</span>
                    <span className="text-muted-foreground text-sm">
                      {d.when}, {d.time}
                    </span>
                  </span>
                  <span className="shrink-0 text-muted-foreground text-sm">{missing(d)} to go</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Screen>
  )
}

function DinnerDetail({
  app,
  dinner,
  onBack,
  frame,
}: {
  app: App
  dinner: Dinner
  onBack?: () => void
  frame?: RefObject<HTMLDivElement | null>
}) {
  const [open, setOpen] = useState(false)
  const [dish, setDish] = useState<Dish | null>(null)
  const [what, setWhat] = useState('')
  const [buy, setBuy] = useState(true)
  const ideas = (dish && app.content.ideas[dish.wish]) ?? []
  const pick = (next: Dish) => {
    setDish(next)
    setWhat('')
    setOpen(true)
  }
  const shopping = ideas.find((i) => i.name === what)?.buy ?? []

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!dish || !what.trim()) return
    app.bring(dinner.id, dish.id, what.trim(), buy ? shopping : [])
    setOpen(false)
  }

  return (
    <Screen back={onBack}>
      <h1 className="type-display text-3xl">{dinner.title}</h1>
      <ul className="grid gap-1.5 pt-3 text-sm">
        <li className="flex items-center gap-2">
          <ClockIcon aria-hidden className="size-4.5 text-muted-foreground" />
          {dinner.when}, {dinner.time}
        </li>
        <li className="flex items-center gap-2">
          <MapPinIcon aria-hidden className="size-4.5 text-muted-foreground" />
          {dinner.where}
        </li>
      </ul>
      {dinner.note && <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm">{dinner.note}</p>}
      <h2 className="pt-7 pb-1 font-semibold text-base">Who brings what</h2>
      <ul className="divide-y divide-border">
        {[...dinner.dishes]
          .sort((a, b) => Number(Boolean(a.who)) - Number(Boolean(b.who)))
          .map((d) => (
            <li key={d.id} className="flex min-h-17 items-center gap-3 py-2.5">
              {d.who ? (
                <Avatar name={d.who} size="md" />
              ) : (
                <span
                  aria-hidden
                  className="size-10 shrink-0 rounded-full border-2 border-input border-dashed"
                />
              )}
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{d.what ?? d.wish}</span>
                <span className="truncate text-muted-foreground text-sm">
                  {d.who === app.content.you ? 'You' : (d.who ?? 'Nobody yet')}
                </span>
              </span>
              {!d.who ? (
                <Button size="sm" variant="soft" onClick={() => pick(d)}>
                  I bring it
                </Button>
              ) : (
                d.who === app.content.you && (
                  <Button size="sm" variant="ghost" onClick={() => app.release(dinner.id, d)}>
                    Give back
                  </Button>
                )
              )}
            </li>
          ))}
      </ul>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent container={frame} className="max-h-[calc(100%-2rem)]">
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <DrawerHeader>
              <DrawerTitle>{dish?.wish}</DrawerTitle>
              <DrawerDescription>For {dinner.title}. Everyone sees it at once.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="grid content-start gap-4 pb-2">
              <Input
                aria-label="What you bring"
                placeholder="What will you make?"
                value={what}
                onValueChange={setWhat}
                className="h-control-lg"
              />
              {ideas.length > 0 && (
                <ul aria-label="Ideas" className="divide-y divide-border">
                  {ideas.map((idea) => {
                    const on = idea.name === what
                    return (
                      <li key={idea.name}>
                        {/* design-ok: a row of a list */}
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => setWhat(idea.name)}
                          className="flex min-h-14 w-full items-center gap-3 text-left"
                        >
                          <span className="grid min-w-0 flex-1">
                            <span className="font-medium">{idea.name}</span>
                            <span className="truncate text-muted-foreground text-sm">
                              {idea.buy.join(', ')}
                            </span>
                          </span>
                          {on && <CheckIcon aria-hidden weight="bold" className="size-5 text-brand-text" />}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
              {shopping.length > 0 && (
                <Label className="justify-between gap-4 font-normal">
                  Put {shopping.length} things on my shopping list
                  <Switch checked={buy} onCheckedChange={setBuy} />
                </Label>
              )}
            </DrawerBody>
            <DrawerFooter>
              <Button size="lg" type="submit" disabled={!what.trim()}>
                I bring it
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </Screen>
  )
}

function Shopping({ app }: { app: App }) {
  const [text, setText] = useState('')
  const dishes = [...new Set(app.shopping.map((s) => s.dish))]
  const left = app.shopping.filter((s) => !s.bought).length
  return (
    <Screen>
      <div className="flex items-baseline justify-between gap-3 pb-5">
        <h1 className="type-display text-3xl">Shopping</h1>
        <p role="status" className="text-muted-foreground text-sm">
          {app.shopping.length === 0 ? '' : left ? `${left} left` : 'All in the bag'}
        </p>
      </div>
      <form
        className="flex gap-2 pb-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) app.add(text.trim())
          setText('')
        }}
      >
        <Input aria-label="Add something" placeholder="Add something" value={text} onValueChange={setText} />
        <Button type="submit" size="icon" variant="soft" aria-label="Add">
          <PlusIcon weight="bold" />
        </Button>
      </form>
      {dishes.length === 0 && (
        <p className="py-6 text-muted-foreground text-sm">
          Say what you bring to a dinner and its list lands here.
        </p>
      )}
      {dishes.map((dish) => (
        <section key={dish} aria-label={dish} className="pb-5">
          <h2 className="pb-1 text-muted-foreground text-sm">{dish}</h2>
          <ul className="divide-y divide-border">
            {app.shopping
              .filter((s) => s.dish === dish)
              .map((item) => (
                <li key={item.id}>
                  {/* design-ok: the whole row ticks the item, easy to hit with one thumb */}
                  <button
                    type="button"
                    aria-pressed={item.bought}
                    onClick={() => app.toggle(item.id)}
                    className="flex min-h-13 w-full items-center gap-3 text-left"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-6 shrink-0 place-items-center rounded-full border-2 border-input',
                        item.bought && 'border-brand bg-brand text-brand-foreground',
                      )}
                    >
                      {item.bought && <CheckIcon weight="bold" className="size-3.5" />}
                    </span>
                    <span className={cn('min-w-0', item.bought && 'text-muted-foreground line-through')}>
                      {item.name}
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </Screen>
  )
}

function You({ app }: { app: App }) {
  const { eat, setEat } = app
  return (
    <Screen title="You">
      <div className="flex items-center gap-4 pb-7">
        <Avatar name={app.content.you} size="lg" />
        <p className="font-semibold text-lg">{app.content.you}</p>
      </div>
      <h2 className="font-semibold text-base">What cooks should know</h2>
      <p className="pb-2 text-muted-foreground text-sm">Shown to everyone who plans a dinner with you.</p>
      <ul className="divide-y divide-border">
        {['No meat', 'No fish', 'No nuts', 'No alcohol'].map((label) => (
          <li key={label}>
            <Label className="flex min-h-13 justify-between gap-4 font-normal text-base">
              {label}
              <Switch
                checked={eat[label] ?? false}
                onCheckedChange={(on) => setEat({ ...eat, [label]: on })}
              />
            </Label>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

const TABS: { id: Tab; label: string; Icon: Icon }[] = [
  { id: 'dinners', label: 'Dinners', Icon: ForkKnifeIcon },
  { id: 'shopping', label: 'Shopping', Icon: ShoppingBagIcon },
  { id: 'you', label: 'You', Icon: UserIcon },
]

function Phone({
  app,
  start = 'dinners',
  startDinner,
  frame,
  state,
}: {
  app: App
  start?: Tab
  startDinner?: string
  frame?: RefObject<HTMLDivElement | null>
  state: 'ready' | 'loading' | 'error'
}) {
  const [tab, setTab] = useState(start)
  const [open, setOpen] = useState(startDinner)
  const dinner = app.dinners.find((d) => d.id === open)
  const left = app.shopping.filter((s) => !s.bought).length
  return (
    <div className="@container h-full">
      <div className="flex h-full min-h-0 flex-col bg-background text-base @3xl:flex-row-reverse">
        {state === 'loading' && tab === 'dinners' ? (
          <div
            aria-busy="true"
            className="min-w-0 flex-1 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] @3xl:pt-10"
          >
            <span className="sr-only">Loading dinners</span>
            <div className="mx-auto max-w-xl">
              <Skeleton className="mb-6 h-9 w-36" />
              <Skeleton className="h-96 rounded-2xl @3xl:h-68" />
              <Skeleton shape="text" lines={2} className="max-w-64 pt-8" />
            </div>
          </div>
        ) : state === 'error' && tab === 'dinners' ? (
          <Empty className="min-w-0 flex-1 justify-center">
            <EmptyTitle as="h1">You are offline</EmptyTitle>
            <EmptyDescription>
              Your shopping list still works. Dinners come back with the connection.
            </EmptyDescription>
            <EmptyActions>
              <Button size="lg" variant="secondary" onClick={() => location.reload()}>
                Try again
              </Button>
            </EmptyActions>
          </Empty>
        ) : tab === 'shopping' ? (
          <Shopping key="shopping" app={app} />
        ) : tab === 'you' ? (
          <You key="you" app={app} />
        ) : dinner ? (
          <DinnerDetail
            key={dinner.id}
            app={app}
            dinner={dinner}
            frame={frame}
            onBack={() => setOpen(undefined)}
          />
        ) : (
          <Dinners key="dinners" app={app} onOpen={setOpen} />
        )}
        <nav
          aria-label="Main"
          className="shrink-0 border-t bg-background pb-[max(0.375rem,env(safe-area-inset-bottom))] @3xl:w-60 @3xl:border-t-0 @3xl:border-r @3xl:bg-sunken @3xl:p-3"
        >
          <p className="type-display hidden px-3 pt-3 pb-5 text-xl @3xl:block">{app.content.name}</p>
          <ul className="grid grid-cols-3 @3xl:grid-cols-1 @3xl:gap-1">
            {TABS.map(({ id, label, Icon }) => {
              const on = tab === id
              return (
                <li key={id}>
                  {/* design-ok: a tab of the bottom bar */}
                  <button
                    type="button"
                    aria-current={on ? 'page' : undefined}
                    onClick={() => {
                      setTab(id)
                      // A second tap on Dinners goes back to the list, as people expect on a phone.
                      if (id === 'dinners') setOpen(on ? undefined : open)
                    }}
                    className={cn(
                      'pressable relative flex min-h-13 w-full flex-col items-center justify-center gap-0.5 pt-2 text-muted-foreground text-xs -outline-offset-4',
                      '@3xl:min-h-12 @3xl:flex-row @3xl:justify-start @3xl:gap-3 @3xl:rounded-lg @3xl:px-3 @3xl:pt-0 @3xl:text-base @3xl:hover:text-foreground',
                      on && 'font-semibold text-brand-text @3xl:bg-brand-soft @3xl:hover:text-brand-text',
                    )}
                  >
                    <span className="relative">
                      <Icon aria-hidden weight={on ? 'fill' : 'regular'} className="size-6" />
                      {id === 'shopping' && left > 0 && (
                        <span className="absolute -top-1 left-3.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 font-semibold text-brand-foreground text-xs leading-none ring-2 ring-background">
                          {left}
                          <span className="sr-only"> left to buy</span>
                        </span>
                      )}
                    </span>
                    {label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </div>
  )
}

export interface PhoneAppProps {
  content?: typeof phoneContent
  state?: 'ready' | 'loading' | 'empty' | 'error'
  className?: string
}

/** The app. The bar is under the thumb on a phone and stands at the side on a wide window. */
export function PhoneApp({ content = phoneContent, state = 'ready', className }: PhoneAppProps) {
  const app = useApp(state === 'empty' ? { ...content, dinners: [], shopping: [] } : content)
  return (
    <main className={cn('h-dvh', className)}>
      <Phone app={app} state={state === 'empty' ? 'ready' : state} />
    </main>
  )
}

/** Keeps a screen, and the drawer that opens in it, inside a phone-sized box. */
function Frame({
  label,
  children,
}: {
  label: string
  children: (frame: RefObject<HTMLDivElement | null>) => ReactNode
}) {
  const frame = useRef<HTMLDivElement>(null)
  return (
    <figure className="grid w-[23.5rem] max-w-full shrink-0 snap-center gap-3">
      <div
        ref={frame}
        className="relative h-[46rem] translate-z-0 overflow-hidden rounded-2xl border border-border-strong bg-background"
      >
        {children(frame)}
      </div>
      <figcaption className="text-center text-muted-foreground text-sm">{label}</figcaption>
    </figure>
  )
}

/** Three screens of the same app next to each other. Say yes to a dish on one and watch the others. */
export function PhoneScreens({ content = phoneContent, className }: Omit<PhoneAppProps, 'state'>) {
  const app = useApp(content)
  return (
    <div className={cn('min-h-dvh bg-sunken', className)}>
      <div className="mx-auto flex w-fit max-w-full snap-x gap-8 overflow-x-auto px-6 py-10">
        <Frame label="What is coming up">{(f) => <Phone app={app} state="ready" frame={f} />}</Frame>
        <Frame label="One dinner">
          {(f) => <Phone app={app} state="ready" frame={f} startDinner={content.dinners[0]?.id} />}
        </Frame>
        <Frame label="What you still have to buy">
          {(f) => <Phone app={app} state="ready" frame={f} start="shopping" />}
        </Frame>
      </div>
    </div>
  )
}
