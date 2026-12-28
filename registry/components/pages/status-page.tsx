'use client'

import { CheckCircleIcon, WarningIcon, XCircleIcon } from '@phosphor-icons/react'
import { Link } from '@/components/ui/link'
import { cn } from '@/lib/cn'

type State = 'working' | 'slow' | 'down'

export interface Service {
  name: string
  /** What stops for a customer when this stops. */
  does: string
  state: State
  /** What is going on, when it is not working. One sentence. */
  now?: string
}

export interface StatusPageProps {
  services?: Service[]
  /** When the last check ran, in words: "2 minutes ago". */
  checked?: string
}

/** Replace with your own. Write incidents for the people who were hit, not for engineers. */
const content = {
  name: 'Kiln Queue',
  services: [
    { name: 'Booking', does: 'Taking a shelf and seeing the calendar', state: 'working' },
    { name: 'Kiln alerts', does: 'Messages when a kiln stops climbing or is done', state: 'working' },
    { name: 'Billing', does: 'Bills to members and their payments', state: 'working' },
    { name: 'Exports', does: 'Firing logs as a spreadsheet', state: 'working' },
  ] satisfies Service[],
  incidents: [
    {
      date: '3 December',
      title: 'Alerts came up to 40 minutes late',
      lasted: '18:10 to 20:25',
      story: [
        'If your kiln finished that evening, we told you too late. Nothing was lost and no kiln was affected, only the message.',
        'One studio had sent us a year of readings in one go, and your alerts waited in line behind them. Alerts now have a line of their own.',
      ],
    },
    {
      date: '14 October',
      title: 'Nobody could book for 25 minutes',
      lasted: '09:02 to 09:27',
      story: [
        'We changed how shelves are stored and forgot that studios with one kiln look different. We put the old version back.',
        'We now try every change on a copy of a one-kiln studio first. That was the check that was missing.',
      ],
    },
  ],
  contact: 'help@example.com',
}

const LOOK = {
  working: { word: 'Working', icon: CheckCircleIcon, text: 'text-success-text', soft: 'bg-success-soft' },
  slow: { word: 'Slow', icon: WarningIcon, text: 'text-warning-text', soft: 'bg-warning-soft' },
  down: {
    word: 'Not working',
    icon: XCircleIcon,
    text: 'text-destructive-text',
    soft: 'bg-destructive-soft',
  },
} as const

const list = (names: string[]) =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

/** The whole answer in one sentence, worked out from the services. */
function sentence(services: Service[]) {
  const named = (s: State) => list(services.filter((x) => x.state === s).map((x) => x.name))
  const count = (s: State) => services.filter((x) => x.state === s).length
  const [down, slow] = [named('down'), named('slow')]
  if (!down && !slow) return 'Everything is working'
  if (count('down') === services.length) return 'Nothing is working right now'
  const parts = [down && `${down} not working`, slow && `${slow} running slow`].filter(Boolean)
  // "The rest" only when there is one.
  return services.some((x) => x.state === 'working')
    ? `${parts.join('. ')}. The rest is fine`
    : parts.join('. ')
}

export function StatusPage({ services = content.services, checked }: StatusPageProps) {
  const worst: State = services.some((s) => s.state === 'down')
    ? 'down'
    : services.some((s) => s.state === 'slow')
      ? 'slow'
      : 'working'
  const look = LOOK[worst]
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main>
        <header className={cn('w-full', look.soft)}>
          <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-14 sm:px-6 sm:pb-20">
            <p className="flex justify-between gap-6 text-sm">
              <a href="/" className="rounded-sm font-semibold">
                {content.name}
              </a>
              {checked && <span className="text-foreground">Checked {checked}</span>}
            </p>
            <look.icon
              aria-hidden
              weight="fill"
              className={cn('mt-14 size-12 sm:mt-20 sm:size-14', look.text)}
            />
            <h1 className="type-display mt-4 max-w-[20ch] text-balance text-5xl sm:text-6xl">
              {sentence(services)}
            </h1>
          </div>
        </header>

        <div className="mx-auto w-full max-w-3xl px-4 pb-24 sm:px-6">
          <h2 className="sr-only">Services</h2>
          <ul className="pt-6">
            {services.map((s) => {
              const l = LOOK[s.state]
              return (
                <li key={s.name} className="flex items-baseline justify-between gap-6 border-b py-4">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{s.name}</h3>
                    <p className="text-muted-foreground text-sm">{s.does}</p>
                    {s.now && <p className="mt-1.5 max-w-[52ch]">{s.now}</p>}
                  </div>
                  <span className={cn('flex shrink-0 items-center gap-1.5 font-medium text-sm', l.text)}>
                    <l.icon aria-hidden weight="fill" className="size-4" />
                    {l.word}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-5 text-muted-foreground text-sm">
            Broken for you, but fine here? Write to{' '}
            <Link href={`mailto:${content.contact}`}>{content.contact}</Link>. We may not know yet.
          </p>

          <h2 className="type-display mt-20 text-3xl">What went wrong before</h2>
          <p className="mt-2 text-muted-foreground text-sm">Invented examples. Put in your own.</p>
          <div className="mt-8 grid gap-12">
            {content.incidents.map((i) => (
              <article key={i.title} className="grid gap-x-10 gap-y-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <div className="text-muted-foreground text-sm sm:pt-0.5">
                  <p className="font-medium text-foreground">{i.date}</p>
                  <p className="tabular-nums">{i.lasted}</p>
                </div>
                <div className="grid gap-3">
                  <h3 className="font-semibold text-lg">{i.title}</h3>
                  {i.story.map((p) => (
                    <p key={p} className="max-w-[60ch]">
                      {p}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
