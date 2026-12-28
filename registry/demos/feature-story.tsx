import type { ReactNode } from 'react'
import { FeatureStory } from '@/components/blocks/feature-story'

const height = (t: number) => 3.1 + 2.2 * Math.cos(((t - 11.4) / 12.42) * 2 * Math.PI)
const NEEDED = 2.9
const times = Array.from({ length: 97 }, (_, i) => i / 4)
const x = (t: number) => (t / 24) * 100
const y = (h: number) => 100 - ((h - 0.4) / 5.4) * 100
const path = times.map((t, i) => `${i ? 'L' : 'M'}${x(t).toFixed(2)} ${y(height(t)).toFixed(2)}`).join('')

const Screen = ({ title, note, children }: { title: string; note: string; children: ReactNode }) => (
  <div className="panel p-5 sm:p-7">
    <div className="flex flex-wrap items-baseline justify-between gap-x-6">
      <p className="font-semibold text-lg">{title}</p>
      <p className="text-muted-foreground text-sm">{note}</p>
    </div>
    <div className="mt-6">{children}</div>
  </div>
)

/** The tide over a day. The filled part is when there is enough water over the bar. */
function Tide() {
  return (
    <Screen title="Garrow bar, Saturday" note="You need 2.9 m, the dashed line">
      <div className="relative h-56 sm:h-64">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full" aria-hidden="true">
          <defs>
            <clipPath id="enough-water">
              <rect width="100" height={y(NEEDED)} />
            </clipPath>
          </defs>
          <path d={`${path}L100 100L0 100Z`} className="fill-muted" />
          <path d={`${path}L100 100L0 100Z`} className="fill-brand-soft" clipPath="url(#enough-water)" />
          <path
            d={path}
            className="fill-none stroke-brand"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M0 ${y(NEEDED)}H100`}
            className="stroke-border-strong"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <p
          className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap pb-2 font-medium text-brand-text text-xs sm:text-sm"
          style={{ left: `${x(11.4)}%`, top: `${y(NEEDED)}%` }}
        >
          08:06 to 14:42
        </p>
      </div>
      <div className="mt-2 flex justify-between text-muted-foreground text-xs">
        {['00:00', '06:00', '12:00', '18:00', '24:00'].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </Screen>
  )
}

const LEGS = [
  ['05:40', 'Slip the mooring at Pell', 'First light 05:21'],
  ['08:10', 'Cape buoy', 'Tide turns in your favour'],
  ['11:20', 'Garrow bar', '5.3 m of water, high tide at 11:24'],
  ['11:45', 'Alongside, berth 6', 'Lock closes at 13:00'],
]

function Passage() {
  return (
    <Screen title="Pell to Garrow" note="24 miles at 4.5 knots">
      <ol className="divide-y border-t">
        {LEGS.map(([time, place, note]) => (
          <li key={time} className="grid grid-cols-[4rem_minmax(0,1fr)] py-3.5">
            <span className="font-semibold">{time}</span>
            <span>
              {place}
              <span className="block text-muted-foreground text-sm">{note}</span>
            </span>
          </li>
        ))}
      </ol>
    </Screen>
  )
}

function Late() {
  return (
    <Screen title="On the water" note="Updated 09:32">
      <p className="type-display text-5xl">1 h 50 min to spare</p>
      <p className="mt-3 max-w-[46ch] text-muted-foreground">
        You passed the Cape buoy at 09:20 and not at 08:10. At this speed you reach the bar at 12:52. It has
        enough water until 14:42.
      </p>
      <div className="relative mt-14 h-3 rounded-sm bg-muted">
        <div className="absolute inset-y-0 left-0 w-[72%] rounded-l-sm bg-brand-soft" />
        <div className="absolute -inset-y-1.5 left-[72%] w-1 rounded-sm bg-brand" />
        <span className="absolute -top-8 left-[72%] -translate-x-1/2 font-medium text-sm">You, 12:52</span>
      </div>
      <div className="mt-3 flex justify-between text-muted-foreground text-xs">
        <span>Bar opens 08:06</span>
        <span>Closes 14:42</span>
      </div>
    </Screen>
  )
}

export function TidePlanner() {
  return (
    <FeatureStory
      title="Arrive while there is water"
      intro="Most small harbours have a shallow bar at the entrance. Slack Water plans the whole trip backwards from the hours you can cross it."
      parts={[
        {
          title: 'It knows when you can get in',
          body: (
            <>
              <p>
                Tell it how deep your boat sits and how much room you like under the keel. It adds the tide
                tables and the charted depth of the bar.
              </p>
              <p>What is left is a few hours a day, drawn as one filled hill.</p>
            </>
          ),
          picture: <Tide />,
        },
        {
          title: 'It counts back to a start time',
          body: (
            <p>
              From the middle of that gap it works back through each leg, with the stream for or against you,
              to the hour you have to leave. If that is before first light, it says so.
            </p>
          ),
          picture: <Passage />,
        },
        {
          title: 'It keeps counting when you are late',
          body: (
            <p>
              Once you are out, there is one number on the screen: how long you can still take. No signal is
              needed, the tables are on your phone.
            </p>
          ),
          picture: <Late />,
        },
      ]}
    />
  )
}
