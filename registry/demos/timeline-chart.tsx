import { TimelineChart } from '@/components/ui/timeline-chart'

const DAY = 86_400_000
const day = (month: number, date: number) => Date.UTC(2027, month - 1, date)
const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function KitchenRefit() {
  return (
    <TimelineChart
      className="max-w-4xl"
      label="Kitchen refit, March to April"
      tick={7 * DAY}
      formatTime={(t) => short.format(t)}
      formatLength={(ms) => `${Math.round(ms / DAY)} days`}
      now={{ at: day(3, 24), name: 'Today' }}
      spans={[
        { name: 'Strip out', lane: 'Builder', start: day(3, 1), end: day(3, 5) },
        { name: 'New wall', lane: 'Builder', start: day(3, 5), end: day(3, 15) },
        { name: 'Plaster', lane: 'Builder', start: day(3, 17), end: day(3, 24) },
        { name: 'First wiring', lane: 'Electrician', start: day(3, 8), end: day(3, 12) },
        { name: 'Inspection', lane: 'Electrician', start: day(3, 15), end: day(3, 17), state: 'failed' },
        {
          name: 'Inspection again',
          lane: 'Electrician',
          start: day(3, 26),
          end: day(3, 28),
          state: 'planned',
        },
        { name: 'Pipes', lane: 'Plumber', start: day(3, 6), end: day(3, 16) },
        { name: 'Sink and taps', lane: 'Plumber', start: day(4, 5), end: day(4, 8), state: 'planned' },
        { name: 'Cabinets made', lane: 'Joiner', start: day(3, 3), end: day(3, 29) },
        { name: 'Worktop cut', lane: 'Joiner', start: day(3, 20), end: day(4, 2) },
        { name: 'Fitting', lane: 'Joiner', start: day(3, 30), end: day(4, 9), state: 'planned' },
      ]}
    />
  )
}

const seconds = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

export function BuildJobs() {
  return (
    <TimelineChart
      className="max-w-2xl"
      label="Build of a phone app"
      tick={60}
      formatTime={seconds}
      formatLength={(s) => `${s} seconds`}
      spans={[
        { name: 'Install', lane: 'Runner 1', start: 0, end: 48 },
        { name: 'Unit tests', lane: 'Runner 1', start: 48, end: 171 },
        { name: 'Lint', lane: 'Runner 2', start: 48, end: 66 },
        { name: 'Android build', lane: 'Runner 2', start: 66, end: 288 },
        { name: 'Screen tests', lane: 'Runner 3', start: 171, end: 204, state: 'failed' },
      ]}
    />
  )
}
