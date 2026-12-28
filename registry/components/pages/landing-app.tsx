'use client'

/*
 * Who is looking: a parent on the sofa with a phone, who threw out three boxes of something on Sunday.
 * What they came to do: see if this is less work than a marker pen on the lid.
 * What they must see first: the app in a phone, showing a freezer that looks like theirs.
 */
import { CarrotIcon, CookingPotIcon, FishSimpleIcon, IceCreamIcon, ShrimpIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { ClosingAction } from '@/components/blocks/closing-action'
import { FeaturePair } from '@/components/blocks/feature-pair'
import { FeatureStory } from '@/components/blocks/feature-story'
import { HeroMedia } from '@/components/blocks/hero-media'
import { Pricing } from '@/components/blocks/pricing'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'

/** Replace all of this with your own. */
const content = {
  name: 'Thaw',
  title: 'Know what is in the freezer',
  detail: 'Take a photo as you put it in. Thaw writes the label, counts the weeks and says when to eat it.',
  /** The link to your page in the store. */
  action: { label: 'Get Thaw', href: 'https://example.com/get-thaw' },
  facts: ['iPhone and Android', 'Free for one freezer'],
  shelves: [
    {
      icon: CookingPotIcon,
      what: 'Lentil soup',
      note: '3 portions, drawer 1',
      left: 'This week',
      tone: 'warning',
    },
    {
      icon: FishSimpleIcon,
      what: 'Cod fillets',
      note: '4 pieces, drawer 2',
      left: '3 weeks',
      tone: 'neutral',
    },
    {
      icon: CarrotIcon,
      what: 'Peas and carrots',
      note: 'Half a bag, drawer 2',
      left: '5 months',
      tone: 'neutral',
    },
    { icon: ShrimpIcon, what: 'Prawns', note: '250 g, drawer 3', left: '2 months', tone: 'neutral' },
    { icon: IceCreamIcon, what: 'Vanilla ice cream', note: 'Behind the peas', left: 'Soon', tone: 'brand' },
  ],
} as const

const Name = () => <span className="type-display text-3xl">{content.name}</span>

const Get = ({ size = 'lg' }: { size?: 'md' | 'lg' }) => (
  <a href={content.action.href} className={buttonVariants({ size })}>
    {content.action.label}
  </a>
)

/** The edge of a phone around a real, small screen. */
function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'w-full max-w-88 rounded-2xl bg-foreground p-2.5 shadow-lg dark:bg-border-strong',
        className,
      )}
    >
      <div className="overflow-hidden rounded-inner-2 bg-background [--outer-radius:var(--radius-2xl)]">
        <div className="flex justify-center pt-3">
          <span className="h-1.5 w-16 rounded-full bg-border-strong" />
        </div>
        {children}
      </div>
    </div>
  )
}

function FreezerList() {
  return (
    <div className="px-5 pt-5 pb-7">
      <p className="type-display text-3xl">Freezer</p>
      <p className="text-muted-foreground text-sm">5 things, 1 to eat this week</p>
      <ItemGroup className="mt-3">
        {content.shelves.map(({ icon: Icon, what, note, left, tone }) => (
          <Item key={what}>
            <ItemMedia className="text-foreground [&>svg]:size-7">
              <Icon weight="duotone" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{what}</ItemTitle>
              <ItemDescription>{note}</ItemDescription>
            </ItemContent>
            <Badge variant={tone}>{left}</Badge>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}

/** The freezer itself, with the phone in front of it. */
function Kitchen() {
  return (
    <div aria-hidden inert className="relative bg-brand-soft">
      <div className="absolute inset-y-0 right-0 left-0 md:left-[46%]">
        <div className="absolute inset-x-6 top-0 grid h-full grid-rows-3 gap-3 rounded-b-2xl bg-card p-3 shadow-lg md:inset-x-12 md:bottom-14 md:h-auto">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-start justify-between rounded-xl bg-brand-soft p-4">
              <span className="h-2.5 w-24 rounded-full bg-brand-line" />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 top-12 flex justify-center px-8 md:top-auto md:bottom-10">
          <Phone>
            <FreezerList />
          </Phone>
        </div>
      </div>
    </div>
  )
}

function Label() {
  return (
    <Phone className="mx-auto">
      <div className="grid gap-5 px-5 pt-6 pb-8">
        <div className="grid h-52 place-items-center rounded-xl bg-brand-soft text-brand-text">
          <CookingPotIcon weight="duotone" className="size-24" />
        </div>
        <div>
          <p className="type-display text-2xl">Lentil soup</p>
          <p className="text-muted-foreground">Looks like about 3 portions</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="brand">Drawer 1</Badge>
          <Badge>Good for 3 months</Badge>
        </div>
      </div>
    </Phone>
  )
}

function Tonight() {
  return (
    <Phone className="mx-auto">
      <div className="grid gap-4 px-5 pt-6 pb-8">
        <p className="type-display text-3xl">Eat this week</p>
        <div className="grid gap-3 rounded-xl bg-warning-soft p-4 text-warning-text">
          <CookingPotIcon weight="duotone" className="size-12" />
          <p>
            <span className="font-semibold">Lentil soup</span> went in on 4 October. Take it out before work
            and it is ready by six.
          </p>
        </div>
        <p className="text-muted-foreground text-sm">Goes with the peas in drawer 2.</p>
      </div>
    </Phone>
  )
}

function Gone() {
  return (
    <Phone className="mx-auto">
      <div className="grid gap-5 px-5 pt-6 pb-8">
        <p className="type-display text-3xl">All eaten</p>
        <ItemGroup>
          {[
            ['Lentil soup', 'Eaten on Tuesday'],
            ['Bread rolls', 'Eaten on Sunday'],
            ['Tomato sauce', 'Eaten on Friday'],
          ].map(([what, when]) => (
            <Item key={what}>
              <ItemContent>
                <ItemTitle className="text-muted-foreground line-through">{what}</ItemTitle>
                <ItemDescription>{when}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
        <p className="font-semibold">Drawer 1 has room again.</p>
      </div>
    </Phone>
  )
}

function Household() {
  const people = ['Ana', 'Rui', 'Grandma']
  return (
    <div className="panel p-5 sm:p-8">
      <p className="type-display text-2xl">Our freezer</p>
      <ItemGroup className="mt-3">
        {[
          ['Ana', 'put in 2 loaves of bread', '18:20'],
          ['Rui', 'took out the cod', '17:45'],
          ['Grandma', 'put in soup. Drawer 1 is full now', 'Sunday'],
        ].map(([who, did, at]) => (
          <Item key={who} className="text-base">
            <Avatar name={who as string} />
            <ItemContent>
              <p>
                <span className="font-semibold">{who}</span> {did}
              </p>
            </ItemContent>
            <span className="shrink-0 text-muted-foreground text-sm">{at}</span>
          </Item>
        ))}
      </ItemGroup>
      <p className="mt-3 border-t pt-4 text-muted-foreground text-sm">
        {people.length} people can open this list.
      </p>
    </div>
  )
}

export function LandingApp() {
  return (
    <>
      <SiteHeader logo={<Name />} homeLabel={`${content.name}, home`} links={[]} action={<Get size="md" />} />
      <main>
        <HeroMedia
          media={<Kitchen />}
          tone="page"
          calm="left"
          title={content.title}
          action={<Get />}
          facts={[...content.facts]}
        >
          <p>{content.detail}</p>
        </HeroMedia>
        <FeatureStory
          title="One photo in, one reminder out"
          parts={[
            {
              title: 'You put something in',
              body: (
                <p>
                  Open Thaw, point, done. It names what it sees and guesses the portions. You fix it if it is
                  wrong, which takes a tap.
                </p>
              ),
              picture: <Label />,
            },
            {
              title: 'It keeps an eye on the weeks',
              body: (
                <p>
                  Fish keeps for less time than bread. Thaw knows, and writes once a week with the one thing
                  that should go next.
                </p>
              ),
              picture: <Tonight />,
            },
            {
              title: 'You eat it',
              body: (
                <p>
                  Swipe it away. The space is counted, so you know if the big pot still fits before you cook
                  it.
                </p>
              ),
              picture: <Gone />,
            },
          ]}
        />
        <div className="bg-sunken">
          <FeaturePair
            main={{
              title: 'Everyone at home sees the same drawers',
              body: 'Send a link to whoever cooks. No account is needed to look, only to change things.',
              picture: <Household />,
            }}
            others={[
              {
                title: 'It works in the cellar',
                body: 'The list is on your phone. Changes go to the others when you are back upstairs.',
              },
              {
                title: 'The photos stay yours',
                body: 'Pictures are read on the phone and thrown away after the label is written.',
                picture: (
                  <p className="type-display text-4xl">
                    0{' '}
                    <span className="font-normal font-sans text-base text-muted-foreground">
                      photos sent to us
                    </span>
                  </p>
                ),
              },
            ]}
          />
        </div>
        <Pricing
          title="One freezer is free"
          intro="If there is another one in the garage, it costs this much for all of them together."
          currency="GBP"
          plans={[
            {
              name: 'More freezers',
              suits: 'You pay when you add the second one, and not before.',
              monthly: 1,
              yearly: 8,
              action: (
                <a
                  href="https://example.com/more-freezers"
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Add a second freezer
                </a>
              ),
            },
          ]}
          rows={[
            { label: 'Freezers and fridges', values: ['Up to 6'] },
            { label: 'Things in each', values: ['No limit'] },
            { label: 'People', values: ['Up to 8'] },
            { label: 'Printed labels', values: [true] },
          ]}
          notIncluded={['Shopping lists and recipes. There are good apps for those.']}
        />
        <ClosingAction
          title="Start with the top drawer"
          action={<Get />}
          after="Five photos and you have a list. Do the other drawers when you are next in there."
        />
      </main>
      <SiteFooter
        links={[
          { label: 'How long things keep', href: 'https://example.com/how-long' },
          { label: 'Privacy', href: 'https://example.com/privacy' },
          { label: 'Write to us', href: 'mailto:hello@example.com' },
        ]}
        note="Thaw is invented for this page."
      />
    </>
  )
}
