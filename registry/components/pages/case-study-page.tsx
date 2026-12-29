'use client'

import { ArrowsClockwiseIcon, BusIcon, WheelchairIcon } from '@phosphor-icons/react'
import { CaseSection } from '@/components/blocks/case-section'
import { ProjectHero } from '@/components/blocks/project-hero'
import { Link } from '@/components/ui/link'
import { Prose } from '@/components/ui/prose'
import { cn } from '@/lib/cn'

/** Replace with your own project. The pictures are drawn below; use screenshots of the real thing instead. */
const content = {
  back: { label: 'All work', href: '#work' },
  hero: {
    title: 'The stop page',
    summary:
      'A village bus comes eleven times a day. People open this page standing in the rain, with one free hand, to learn one thing: do I have to run?',
    facts: [
      { name: 'What I did', value: 'Research, design, front end' },
      { name: 'With', value: 'One back-end developer, two drivers' },
      { name: 'When', value: 'March to June 2025' },
    ],
  },
  next: { label: 'Room Seven, a calendar for nine bands', href: '#room-seven' },
}

const phone = 'mx-auto h-full w-full max-w-64 overflow-hidden rounded-t-2xl bg-background shadow-md'

/** The old page: the whole timetable, as it was printed. */
function TimetableBefore() {
  const hours = ['05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18']
  return (
    <div className="h-108 bg-sunken px-6 pt-8">
      <div className={phone}>
        <p className="border-b px-3 py-2 text-xs">Line 34 Mon-Fri (1) Sat (2) Hol (3)</p>
        <div className="grid grid-cols-5 px-1 text-xs tabular-nums">
          {hours.map((h, r) =>
            [`${h}:12`, `${h}:19`, `${h}:27`, `${h}:41`, `${h}:58`].map((t, c) => (
              <span
                key={t}
                className={cn(
                  'border-b px-1.5 py-[0.3125em]',
                  c === 1 && 'bg-muted',
                  (r * 3 + c) % 4 === 0 && 'text-muted-foreground',
                )}
              >
                {(r * 3 + c) % 4 === 0 ? '|' : t}
                {(r + c) % 5 === 0 ? '²' : ''}
              </span>
            )),
          )}
        </div>
      </div>
    </div>
  )
}

/** The new page: minutes until the next one, then the two after it. */
function StopAfter() {
  return (
    <div className="h-108 bg-brand-soft px-6 pt-8">
      <div className={cn(phone, 'px-5 pt-5')}>
        <p className="flex items-center justify-between text-sm">
          <span className="font-semibold">Mill Bridge</span>
          <ArrowsClockwiseIcon aria-hidden className="text-muted-foreground" />
        </p>
        <p className="mt-6 text-muted-foreground text-sm">To the station</p>
        <p className="type-display mt-1 text-5xl">6 min</p>
        <p className="mt-1.5 text-sm">You can walk. It is two minutes from here.</p>
        <ul className="mt-6 divide-y border-y text-sm">
          {['15:41', '16:27'].map((t) => (
            <li key={t} className="flex justify-between py-2.5">
              <span className="font-medium tabular-nums">{t}</span>
              <span className="text-muted-foreground">on time</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-brand-text text-sm">All departures today</p>
      </div>
    </div>
  )
}

/** The page in three moments: early, close, and gone. */
function ThreeMoments() {
  const states = [
    { big: '14 min', small: 'Finish your coffee.', bar: 'w-1/4', tone: 'bg-background text-foreground' },
    { big: '2 min', small: 'Go now.', bar: 'w-4/5', tone: 'bg-brand text-brand-foreground' },
    { big: 'Gone', small: 'The next one is at 15:41.', bar: 'w-full', tone: 'bg-foreground text-background' },
  ]
  return (
    <div className="grid h-full grid-cols-3 bg-sunken">
      {states.map((s) => (
        <div key={s.big} className={cn('flex min-w-0 flex-col justify-end p-3 sm:p-7', s.tone)}>
          <BusIcon aria-hidden weight="fill" className="mb-auto size-7" />
          <p className="type-display text-xl sm:text-4xl lg:text-5xl">{s.big}</p>
          <p className="mt-1.5 text-sm">{s.small}</p>
          <span aria-hidden className={cn('mt-4 h-1 rounded-full bg-current', s.bar)} />
        </div>
      ))}
    </div>
  )
}

/** What the driver reports with one press. */
function DriverButtons() {
  return (
    <div className="grid gap-3 bg-sunken p-6 sm:p-10">
      {[
        { icon: BusIcon, text: 'Left on time', on: true },
        { icon: ArrowsClockwiseIcon, text: 'Running late' },
        { icon: WheelchairIcon, text: 'Ramp is out' },
      ].map(({ icon: Icon, text, on }) => (
        <p
          key={text}
          className={cn(
            'flex items-center gap-4 rounded-xl px-6 py-5 text-xl',
            on ? 'bg-brand text-brand-foreground' : 'bg-background',
          )}
        >
          <Icon aria-hidden className="size-7" />
          {text}
        </p>
      ))}
    </div>
  )
}

/** One project from the finished thing to what was learned, with each decision beside its picture. */
export function CaseStudyPage() {
  return (
    <main className="min-h-dvh bg-background px-4 pt-5 pb-20 text-foreground sm:px-6">
      <div className="mx-auto max-w-[var(--page-width,72rem)]">
        <Link href={content.back.href} variant="quiet" className="inline-block py-2 text-sm">
          {content.back.label}
        </Link>
      </div>
      <ProjectHero {...content.hero} media={<ThreeMoments />} className="mt-3" />

      <Prose size="lg" className="mx-auto mt-24 lg:mt-32">
        <p>
          We stood at four stops for two mornings and wrote down what people did with their phones. Nobody
          read the timetable from the top. They looked for the next number after the one on their watch,
          counted on their fingers, and then looked up the road anyway.
        </p>
      </Prose>

      <CaseSection
        className="mt-24 lg:mt-32"
        title="How many minutes until the bus"
        problem="The old page was the printed sheet, made small. To find the next bus you had to know the time, the kind of day, and what the little ² meant."
        decision="The page answers one question, in minutes, from the stop you are at. The full timetable is one press away. We lost the overview on purpose."
        result="The first line now answers the question, and the timetable is one press away. We did not measure more than that."
        compare={{ before: <TimetableBefore />, after: <StopAfter />, defaultValue: 32 }}
        caption="The same stop at the same minute."
      />
      <CaseSection
        className="mt-24 lg:mt-36"
        side="left"
        title="The driver knows first"
        problem="A bus that is late looks exactly like a bus that is on time, until it does not come. The tracking box that would fix it cost more than the bus shelter."
        decision="Three buttons on the driver’s own phone, large enough for gloves. No map, no login after the first time."
        result="Both drivers use it at the last stop, while the doors are open. When they forget, the page says “planned” instead of “on time”."
        media={<DriverButtons />}
      />

      <Prose size="lg" className="mx-auto mt-24 lg:mt-32">
        <h2>What I would do again</h2>
        <p>
          Stand in the rain first. Every good idea in this project came from a wet stop, and none from my
          desk.
        </p>
        <h2>What I would not</h2>
        <p>
          I built an alarm for your usual bus before anyone asked. It took three weeks, and it is switched on
          by four people. I have met two of them.
        </p>
      </Prose>

      <nav aria-label="Next project" className="mx-auto mt-28 max-w-[var(--page-width,72rem)] border-t pt-8">
        <p className="text-muted-foreground">Next</p>
        <a
          href={content.next.href}
          className="type-display mt-1 inline-block rounded-sm text-3xl decoration-2 decoration-brand-line underline-offset-[0.14em] hover:underline"
        >
          {content.next.label}
        </a>
      </nav>
    </main>
  )
}
