import type { ReactNode } from 'react'
import { ChangelogEntry, type ChangelogEntryProps } from '@/components/blocks/changelog-entry'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Link } from '@/components/ui/link'
import { Slider } from '@/components/ui/slider'

type Entry = Omit<ChangelogEntryProps, 'children'> & { body?: ReactNode }

/** Replace with your own releases, newest first. */
const content: {
  product: { name: string; href: string }
  title: string
  intro: string
  feed: { label: string; href: string }
  entries: Entry[]
} = {
  product: { name: 'Quiet Metronome', href: '#home' },
  title: 'What changed',
  intro:
    'Every release of the app, newest first. Small repairs are here too, because they were somebody’s big problem.',
  feed: { label: 'Follow by RSS', href: '#rss' },
  entries: [
    {
      version: '3.2',
      date: '17 December 2026',
      dateTime: '2026-12-17',
      title: 'Practise a passage slower, then let it speed up',
      body: (
        <p>
          Set where you start and where you want to end up. The metronome climbs a little each time you get
          through the passage, and waits at a speed until you play it clean twice.
        </p>
      ),
      media: <Climb />,
      changes: [
        {
          kind: 'added',
          items: ['Speed climbs over 2 to 40 repeats', 'A silent bar between repeats, if you want one'],
        },
        {
          kind: 'changed',
          items: [
            <>
              Tapping <Kbd>T</Kbd> four times now sets the tempo without opening the tempo panel
            </>,
          ],
        },
      ],
    },
    {
      version: '3.1.2',
      date: '2 December 2026',
      dateTime: '2026-12-02',
      title: 'The click no longer drifts with the screen off',
      changes: [
        {
          kind: 'fixed',
          items: [
            'After about ten minutes with a locked phone, the click could run 1 in 400 too slow',
            'Bluetooth headphones no longer swallow the first beat',
          ],
        },
      ],
    },
    {
      version: '3.1',
      date: '9 November 2026',
      dateTime: '2026-11-09',
      title: 'Uneven bars',
      body: (
        <p>
          Bars of five, seven and eleven, split the way you count them. Write 2+2+3 and the strong beats land
          where the tune wants them.
        </p>
      ),
      media: <Beats groups={[2, 2, 3]} />,
      changes: [
        { kind: 'added', items: ['Any grouping up to sixteen beats', 'Names for bars you use often'] },
        {
          kind: 'removed',
          items: ['The old list of time signatures. Your saved ones moved to the new names'],
        },
      ],
    },
  ],
}

/** The tempo going up in steps, one bar per repeat. */
function Climb() {
  const steps = [60, 64, 68, 68, 72, 76, 80, 80, 80, 84, 88, 92, 92, 96]
  return (
    <div className="bg-sunken p-5 sm:p-8">
      <div
        className="flex h-36 items-end gap-1.5 sm:gap-2.5"
        role="img"
        aria-label="Tempo climbs from 60 to 96 over fourteen repeats, staying level when a repeat was not clean."
      >
        {steps.map((bpm, i) => (
          <span
            key={i}
            className={
              steps[i - 1] === bpm ? 'flex-1 rounded-sm bg-border-strong' : 'flex-1 rounded-sm bg-brand'
            }
            style={{ height: `${((bpm - 40) / 56) * 100}%` }}
          />
        ))}
      </div>
      {/* A picture of the control, so it takes no part in the page. */}
      <div inert className="mt-6 flex items-center gap-5 text-sm">
        <span className="whitespace-nowrap font-medium tabular-nums">60 to 96</span>
        <Slider defaultValue={[60, 96]} min={40} max={200} thumbLabels={['Start tempo', 'End tempo']} />
      </div>
    </div>
  )
}

/** One bar, with the first beat of each group large. */
function Beats({ groups }: { groups: number[] }) {
  return (
    <div
      className="flex items-center justify-center gap-6 bg-sunken px-5 py-12 sm:gap-12"
      role="img"
      aria-label={`One bar of ${groups.reduce((a, b) => a + b, 0)} beats, grouped ${groups.join(' plus ')}.`}
    >
      {groups.map((n, g) => (
        <div key={g} className="flex items-center gap-2.5 sm:gap-4">
          {Array.from({ length: n }, (_, i) => (
            <span
              key={i}
              className={
                i === 0
                  ? 'size-7 rounded-full bg-brand sm:size-10'
                  : 'size-3.5 rounded-full bg-border-strong sm:size-5'
              }
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Releases of one product, with a way to be told about the next one. */
export function ChangelogPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 py-14 md:py-20">
          <div>
            <Link href={content.product.href} variant="quiet" className="text-sm">
              {content.product.name}
            </Link>
            <h1 className="type-display mt-2 text-5xl">{content.title}</h1>
            <p className="mt-4 max-w-[48ch] text-lg text-muted-foreground">{content.intro}</p>
          </div>
          <Button variant="outline" nativeButton={false} render={<a href={content.feed.href} />}>
            {content.feed.label}
          </Button>
        </header>
        {content.entries.map(({ body, ...entry }) => (
          <ChangelogEntry key={entry.version} {...entry}>
            {body}
          </ChangelogEntry>
        ))}
      </main>
    </div>
  )
}
