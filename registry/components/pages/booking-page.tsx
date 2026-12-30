'use client'

/*
 * Who is looking: someone with two rolls of film and no place to print them.
 * What they came to do: get a few hours at an enlarger this week.
 * What they must see first: the room, what an hour costs, and the next free times.
 */
import { useMemo, useState } from 'react'
import { BookingSummary } from '@/components/blocks/booking-summary'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { type Slot, SlotPicker } from '@/components/blocks/slot-picker'
import { DarkroomBench } from '@/components/pages/booking-pictures'
import { Button, buttonVariants } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useNow } from '@/hooks/use-now'
import { unwired } from '@/lib/unwired'

/** Replace all of this with your own. */
const content = {
  name: 'Safelight',
  title: 'A darkroom by the hour',
  line: 'Three enlargers, running water and fresh chemistry in an old dairy behind the station in Pune. Bring negatives and paper.',
  timeZone: 'Asia/Kolkata',
  place: 'Pune',
  hourPrice: 350,
  chemistry: 150,
  hours: ['2', '3', '4'],
  links: [
    { label: 'Book', href: '#book' },
    { label: 'What is there', href: '#room' },
  ],
  room: {
    title: 'What is there, and what to bring',
    rows: [
      ['Enlargers', 'Two for 35 mm, one that also takes 6 by 6 and 6 by 9. Lenses are on them.'],
      ['Chemistry', 'Developer, stop and fixer are mixed fresh every morning.'],
      ['Paper', 'Bring your own. We keep a box of test strips for free.'],
      ['Drying', 'A line and pegs. Leave prints overnight and collect them the next day.'],
      ['First time', 'Come between 4 and 6 on a Saturday and someone shows you how, without a fee.'],
    ],
  },
  where: 'Yard behind the station, second door. The code for the lock comes by text message.',
  change: 'Move or cancel it for free until the evening before.',
  closing: 'Please knock before you open the inner door.',
  footer: [
    { label: 'How to find us', href: '#find' },
    { label: 'House rules', href: '#rules' },
    { label: 'Contact', href: '#contact' },
  ],
  note: 'Safelight is an invented place.',
}

/** Stands in for your own list of free times: the next ten days, closed on Mondays. */
function freeSlots(today: Date): Slot[] {
  return Array.from({ length: 10 }, (_, i) => {
    const day = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + i + 1))
    if (day.getUTCDay() === 1) return []
    const date = day.toISOString().slice(0, 10)
    const hours = [
      ['08', '11', '14', '18'],
      ['11', '16', '20'],
      ['09', '14'],
    ][i % 3] as string[]
    return hours.map((h, n) => ({
      start: `${date}T${h}:00:00+05:30`,
      note: i % 3 === 0 && n === 2 ? 'Last enlarger' : undefined,
    }))
  }).flat()
}

export interface BookingPageProps {
  /** Books the time. Throw when it did not work. Without it the page says that nothing was booked. */
  onBook?: (start: string, hours: number) => Promise<unknown>
}

export function BookingPage({ onBook }: BookingPageProps) {
  const now = useNow(undefined, 0)
  const slots = useMemo(() => (now ? freeSlots(now) : []), [now])
  const [start, setStart] = useState<string | null>(null)
  const [hours, setHours] = useState('3')
  const [booked, setBooked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function book() {
    if (!start) return
    if (!onBook) return setProblem(unwired('BookingPage', 'onBook'))
    setBusy(true)
    setProblem('')
    try {
      await onBook(start, Number(hours))
      setBooked(true)
    } catch {
      setProblem('Nothing is booked, because the server did not answer. Try again in a moment.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader
        logo={<span className="type-display text-2xl">{content.name}</span>}
        homeLabel={`${content.name}, home`}
        links={content.links}
        action={
          <a href="#book" className={buttonVariants({ variant: 'secondary' })}>
            Free times
          </a>
        }
      />
      <main>
        <div className="mx-auto grid max-w-[var(--page-width,72rem)] gap-x-12 gap-y-5 px-4 pt-8 pb-8 sm:px-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end md:pt-12">
          <h1 className="type-display text-balance text-6xl">{content.title}</h1>
          <p className="max-w-[48ch] text-lg text-muted-foreground">{content.line}</p>
        </div>
        <div className="mx-auto max-w-[var(--page-width,72rem)] sm:px-6">
          <div className="aspect-[4/3] overflow-hidden sm:aspect-[30/13] sm:rounded-xl">
            <DarkroomBench />
          </div>
        </div>

        <section
          id="book"
          aria-label="Book"
          className="mx-auto grid max-w-[var(--page-width,72rem)] scroll-mt-8 items-start gap-x-14 gap-y-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[minmax(0,1fr)_22rem]"
        >
          <div className="grid gap-8">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <h2 className="type-display text-4xl">When do you want to print?</h2>
              <ToggleGroup
                aria-label="How long"
                value={[hours]}
                onValueChange={([next]) => {
                  if (!next) return
                  setHours(next)
                  setBooked(false)
                }}
              >
                {content.hours.map((h) => (
                  <ToggleGroupItem key={h} value={h}>
                    {h} hours
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <SlotPicker
              slots={slots}
              loading={!now}
              value={start}
              onValueChange={(next) => {
                setStart(next)
                setBooked(false)
              }}
              timeZone={content.timeZone}
              place={content.place}
              length={`${hours} hours each`}
            />
          </div>
          <BookingSummary
            className="lg:sticky lg:top-8"
            what="One enlarger, with chemistry"
            start={start}
            minutes={Number(hours) * 60}
            timeZone={content.timeZone}
            where={content.where}
            prices={[
              {
                label: `${hours} hours at ₹${content.hourPrice}`,
                amount: Number(hours) * content.hourPrice,
              },
              { label: 'Chemistry', amount: content.chemistry },
            ]}
            change={booked ? 'Booked. The door code comes by text message an hour before.' : content.change}
            action={
              <>
                <Button size="lg" loading={busy} disabled={!start || booked} onClick={book}>
                  {booked ? 'Booked' : 'Book this time'}
                </Button>
                {problem && (
                  <p role="alert" className="mt-2 text-destructive-text text-sm">
                    {problem}
                  </p>
                )}
              </>
            }
          />
        </section>

        <section id="room" className="scroll-mt-8 bg-sunken py-16 md:py-24">
          <div className="mx-auto max-w-[var(--page-width,72rem)] px-4 sm:px-6">
            <h2 className="type-display mb-8 max-w-[16ch] text-balance text-4xl">{content.room.title}</h2>
            <dl className="grid gap-x-14 gap-y-7 md:grid-cols-6">
              {content.room.rows.map(([name, text], i) => (
                <div key={name} className={i < 2 ? 'md:col-span-3' : 'md:col-span-2'}>
                  <dt className={i < 2 ? 'font-semibold text-xl' : 'font-semibold'}>{name}</dt>
                  <dd className="mt-1 max-w-[52ch] text-muted-foreground">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter closing={content.closing} links={content.footer} note={content.note} />
    </div>
  )
}
