'use client'

/*
 * Who is looking: someone who got this link in a group chat and gives it ten seconds.
 * What they came to do: decide if it is worth a weekend, then save the date.
 * What they must see first: what it is, when and where, in letters you can read from across a room.
 */
import type { ReactNode } from 'react'
import { Gallery, type GalleryPicture } from '@/components/blocks/gallery'
import { HeroStatement } from '@/components/blocks/hero-statement'
import { Newsletter } from '@/components/blocks/newsletter'
import { Questions } from '@/components/blocks/questions'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { Specs } from '@/components/blocks/specs'
import { RevealText } from '@/components/motion/reveal'
import { Link } from '@/components/ui/link'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'
import { unwired } from '@/lib/unwired'

/** Replace all of this with your own. The posters are drawn at the bottom of the file. */
const content = {
  name: 'Small Tools Fair',
  statement:
    'Forty programs made by one or two people, on tables you can walk up\u00a0to, for two days in March.',
  when: 'Saturday 13 and Sunday 14 March 2027',
  where: 'The Old Tram Depot, Carrow Street',
  action: { label: 'Save me a place', href: '#place' },
  days: [
    {
      day: 'Saturday',
      note: 'Look around',
      slots: [
        ['10:00', 'Doors open, and so does the coffee'],
        ['11:00', 'Makers show one thing each, two minutes, no slides'],
        ['14:00', 'Repair table: bring a program that annoys you'],
        ['17:00', 'Everyone swaps tables for an hour'],
        ['20:00', 'Soup, and lights out at eleven'],
      ],
    },
    {
      day: 'Sunday',
      note: 'Make one',
      slots: [
        ['10:00', 'Pick a problem from the wall'],
        ['10:30', 'Build, in pairs, with a maker walking by'],
        ['15:00', 'Put what you have on a table'],
        ['16:30', 'Everything made that day is released, finished or not'],
      ],
    },
  ],
  facts: [
    { name: 'Entry', value: '£8 a day, under 16 free' },
    { name: 'Places', value: '300 a day' },
    { name: 'Nearest stop', value: 'Carrow Street, tram 4' },
    { name: 'Getting in', value: 'One level, wide doors, seats everywhere' },
    { name: 'Quiet room', value: 'Upstairs, with a lift' },
    { name: 'Laptop', value: 'Only for Sunday. Ten to borrow' },
    { name: 'Food', value: 'Soup and bread, all vegan' },
    { name: 'Photos', value: 'Ask first. A blue sticker means no' },
  ],
}

const PlaceLink = ({ className }: { className?: string }) => (
  <a
    href={content.action.href}
    className={cn(
      buttonVariants({ size: 'lg' }),
      'bg-brand-foreground text-brand hover:bg-brand-foreground',
      className,
    )}
  >
    {content.action.label}
  </a>
)

/** Shapes that stand on 40, each 24 wide. */
const TOOLS = [
  'M4 22h16v18H4z',
  'M12 20a10 10 0 1 1 0 20 10 10 0 0 1 0-20z',
  'M12 17 22 40H2z',
  'M7 6h10v34H7z',
  'M2 40a10 10 0 0 1 20 0z',
  'M5 22h14v12H5zM2 36h20v4H2z',
  'M7 14h10l4 11H3zM11 25h2v11h-2zM6 36h12v4H6z',
  'M2 31h20v9H2z',
  'M3 40V15h6v9h6v8h6v8z',
  'M12 20a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
]

/** Which tool stands where, so that no two neighbours are the same. */
const TABLES = ['07418529631064273598', '46137092850431572689']

/** The sentence says forty, so there are forty, on one long table. On phones on two. */
function FortyTools() {
  return (
    <div className="grid w-full gap-x-3 sm:grid-cols-2">
      {TABLES.map((table) => (
        <svg
          key={table}
          viewBox="0 0 548 40"
          aria-hidden="true"
          className="block w-full border-current/25 fill-current first:max-sm:mb-6 first:max-sm:border-b"
        >
          {[...table].map((tool, i) => (
            <path key={i} transform={`translate(${i * 27.5} 0)`} fillRule="evenodd" d={TOOLS[Number(tool)]} />
          ))}
        </svg>
      ))}
    </div>
  )
}

function Programme() {
  return (
    <section className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 pt-10 pb-24 sm:px-6 sm:pb-32">
      <h2 className="sr-only">Programme</h2>
      <div className="grid gap-x-16 gap-y-16 md:grid-cols-2">
        {content.days.map((d) => (
          <div key={d.day}>
            <h3 className="type-display text-5xl">{d.day}</h3>
            <p className="mt-1 text-lg text-muted-foreground">{d.note}</p>
            <ol className="mt-6 border-t-2 border-t-foreground">
              {d.slots.map(([time, what]) => (
                <li key={time} className="grid grid-cols-[4.5rem_minmax(0,1fr)] border-b py-3.5 text-lg">
                  <span className="font-semibold">{time}</span>
                  <span>{what}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  )
}

export function LandingLaunch({
  // Not wired up must look like not sent.
  onSubscribe = async () => {
    throw new Error(unwired('LandingLaunch', 'onSubscribe'))
  },
}: {
  /** Saves the address of someone who wants a table or a reminder. */
  onSubscribe?: (email: string) => Promise<void>
}) {
  return (
    <>
      {/* The one loud thing on the page: a whole screen in the brand colour, header included. */}
      <SiteHeader
        logo={<span className="font-semibold text-lg">{content.name}</span>}
        homeLabel={`${content.name}, home`}
        links={[]}
        className="bg-brand text-brand-foreground"
      />
      <main>
        <div className="bg-brand text-brand-foreground">
          <HeroStatement
            className="pt-8 sm:pt-12"
            statement={<RevealText>{content.statement}</RevealText>}
            standing={<FortyTools />}
            action={<PlaceLink />}
          >
            <p className="font-semibold text-brand-foreground text-lg">{content.when}</p>
            <p className="text-brand-foreground text-lg">{content.where}</p>
          </HeroStatement>
        </div>
        <Gallery
          title="Some of what will be on the tables"
          className="sm:pt-28"
          pictures={[
            poster('Pip', 'A recorder with one button. Press it to talk, press it to stop.', Pip, 'large'),
            poster('Three', 'A timer that only knows three minutes.', Three),
            poster('Ledge', 'Measures anything on your screen, in anything.', Ledge, 'tall'),
            poster('Oboe', 'Gives you an A until you tell it to stop.', Oboe),
            poster('Rake', 'Puts your downloads folder in rows once a day.', Rake, 'wide'),
            poster('Fold', 'Turns eight pages into one sheet you fold and cut.', Fold, 'wide'),
          ]}
        />
        <Programme />
        <div className="bg-sunken">
          <Specs title="Before you come" facts={content.facts} />
        </div>
        <Questions
          open
          title="Want a table?"
          contact={
            <p>
              Write to <Link href="mailto:fair@example.com">fair@example.com</Link> and say what it does. We
              answer in the order you write.
            </p>
          }
          items={[
            {
              question: 'What counts as a small tool?',
              answer:
                'Something one or two people made and still look after. Free or paid, for a computer, a phone or a workbench.',
            },
            {
              question: 'What does a table cost?',
              answer: 'Nothing. You bring the tool and a way for people to try it.',
            },
            { question: 'Mine is not finished', answer: 'Good. Half of them are not.' },
          ]}
        />
        <div id="place">
          <Newsletter
            title="Save a place"
            submit={content.action.label}
            primary
            className="*:border-b-0"
            onSubscribe={onSubscribe}
            done={(email) => `Done. We write to ${email} when tickets open, one week before everyone else.`}
            promise="Two emails before the fair, none after it."
          >
            <p>Tickets open on 1 February. Leave an address and you can buy yours a week earlier.</p>
          </Newsletter>
        </div>
      </main>
      <SiteFooter
        closing="Made by few, for whoever turns up."
        links={[
          { label: 'Last year’s tables', href: 'https://example.com/last-year' },
          { label: 'How to behave', href: 'https://example.com/conduct' },
          { label: 'Write to us', href: 'mailto:fair@example.com' },
        ]}
        note="The fair is invented for this page."
      />
    </>
  )
}

/* Posters, one per tool. Flat shapes in the three colours of the theme. */

type Art = (props: { whole?: boolean }) => ReactNode

const poster = (title: string, note: string, Art: Art, size?: GalleryPicture['size']): GalleryPicture => ({
  title,
  note,
  size,
  picture: <Art />,
  large: <Art whole />,
})

function Poster({
  name,
  box = '0 0 100 100',
  whole,
  children,
}: {
  name: string
  box?: string
  whole?: boolean
  children: ReactNode
}) {
  return (
    <svg
      viewBox={box}
      preserveAspectRatio={`xMidYMid ${whole ? 'meet' : 'slice'}`}
      role="img"
      aria-label={`Poster for ${name}`}
    >
      {children}
    </svg>
  )
}

const Pip: Art = (props) => (
  <Poster {...props} name="Pip">
    <path d="M0 0h100v100H0Z" className="fill-foreground" />
    <circle cx="50" cy="50" r="31" className="fill-brand" />
    <circle cx="50" cy="50" r="6" className="fill-foreground" />
  </Poster>
)

const Three: Art = (props) => (
  <Poster {...props} name="Three">
    <path d="M0 0h100v100H0Z" className="fill-brand" />
    <path
      d="M30 24h40L48 46a16 16 0 1 1-17 24"
      className="fill-none stroke-brand-foreground"
      strokeWidth="13"
      strokeLinejoin="bevel"
    />
  </Poster>
)

const Ledge: Art = (props) => (
  <Poster {...props} name="Ledge" box="0 0 100 200">
    <path d="M0 0h100v200H0Z" className="fill-muted" />
    <path d="M38 0h62v200H38Z" className="fill-brand" />
    {Array.from({ length: 25 }, (_, i) => (
      <path
        key={i}
        d={`M38 ${i * 8 + 4}h${i % 5 === 0 ? 40 : 20}`}
        className="stroke-brand-foreground"
        strokeWidth="2.4"
      />
    ))}
  </Poster>
)

const Oboe: Art = (props) => (
  <Poster {...props} name="Oboe">
    <path d="M0 0h100v100H0Z" className="fill-muted" />
    {[42, 31, 20, 9].map((r) => (
      <circle key={r} cx="50" cy="50" r={r} className="fill-none stroke-foreground" strokeWidth="5.5" />
    ))}
  </Poster>
)

const Rake: Art = (props) => (
  <Poster {...props} name="Rake" box="0 0 200 100">
    <path d="M0 0h200v100H0Z" className="fill-brand" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path
        key={i}
        d={`M${14 + ((i * 37) % 60)} ${14 + i * 18}H${200 - ((i * 53) % 90)}`}
        className="stroke-brand-foreground"
        strokeWidth="9"
      />
    ))}
  </Poster>
)

const Fold: Art = (props) => (
  <Poster {...props} name="Fold" box="0 0 200 100">
    <path d="M0 0h200v100H0Z" className="fill-foreground" />
    <path d="M30 24 65 14v62L30 86Z" className="fill-background" />
    <path d="M65 14l35 10v62L65 76Z" className="fill-brand" />
    <path d="M100 24l35-10v62l-35 10Z" className="fill-background" />
    <path d="M135 14l35 10v62l-35-10Z" className="fill-brand" />
  </Poster>
)
