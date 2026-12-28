import { useEffect, useState } from 'react'
import { HeroStatement } from '@/components/blocks/hero-statement'
import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

/* The drawings follow the illustration set: lines 2.5 wide, one brand shape that slipped by 4. */
const lines = {
  fill: 'none',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'stroke-foreground',
} as const

/** A robin on the line, and what the app would have written down. */
function Robin() {
  return (
    <div className="flex items-end gap-5">
      <p className="pb-4 text-right text-sm">
        <span className="block font-semibold">Robin</span>
        <span className="text-muted-foreground">07:42, by the gate</span>
      </p>
      <svg viewBox="0 14 104 74" aria-hidden="true" className="h-28 sm:h-40">
        <path d="M50 34h28a28 28 0 0 1-28 28z" className="fill-brand" transform="translate(4 4)" />
        <g {...lines}>
          <path d="M22 34h56a28 28 0 0 1-56 0zM22 34 6 20M50 34a14 14 0 0 1 27.2-4.7L91 34H78M66 26v.1" />
          <path d="M30 34a13 13 0 0 0 26 0M45 61.5v26M57 61v26.5" />
        </g>
      </svg>
    </div>
  )
}

export function BirdingLog() {
  return (
    <HeroStatement
      statement="Write down a bird while it is still on the branch, and find it again by month, by place or by song."
      standing={<Robin />}
      action={
        <>
          <a href="#download" className={buttonVariants({ size: 'lg' })}>
            Download Treeline
          </a>
          <a href="#sample" className={buttonVariants({ size: 'lg', variant: 'ghost' })}>
            See a list
          </a>
        </>
      }
    >
      <p>
        Treeline is a field log for Android and iPhone. It works without a signal, keeps your list on your own
        phone and exports to a plain spreadsheet.
      </p>
      <p>
        Free for one list. <Link href="#prices">Several lists cost £12 a year.</Link>
      </p>
    </HeroStatement>
  )
}

/** The line is the slip. The boat on it has the length the sentence talks about. */
function BoatOnTheSlip() {
  return (
    <svg
      viewBox="0 0 320 124"
      role="img"
      aria-label="A wooden boat of 8.4 metres on blocks"
      className="w-120"
    >
      <path
        d="M37 78Q160 102 279 70C268 90 252 101 236 104H72C56 101 45 92 37 78Z"
        className="fill-brand"
        transform="translate(4 4)"
      />
      <g {...lines}>
        <path d="M20 38Q160 76 302 32C298 68 272 100 236 104H72C44 99 27 72 20 38Z" />
        <path d="M27 58Q160 90 298 49M37 78Q160 103 291 66" />
        <path d="M88 104v19.5h24V104M196 104v19.5h24V104M52 94 38 123.5M256 97l14 26.5" />
        <path d="M20 6v14M302 6v14M20 13h110M192 13h110" />
      </g>
      <text x="161" y="17.5" textAnchor="middle" fontSize="13" className="fill-foreground font-semibold">
        8.4 m
      </text>
    </svg>
  )
}

/** A studio with one sentence, one drawing and one way in. */
export function BoatRepair() {
  return (
    <HeroStatement
      statement="Oak & Pim repairs wooden boats under nine metres, on the slip at Garrow, all year."
      standing={<BoatOnTheSlip />}
      action={
        <a href="#visit" className={buttonVariants({ size: 'lg' })}>
          Ask for a visit
        </a>
      }
    >
      <p>Planks, keels, decks and everything that holds them together. No fibreglass.</p>
      <p>The first look is free inside 40 km. The next space on the slip is in February.</p>
    </HeroStatement>
  )
}

const LEAVES = 21 * 60 + 40

/** Counts to the time in the sentence, on the visitor's own clock. */
function UntilTheBoat() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(tick)
  }, [])
  const left = (LEAVES - now.getHours() * 60 - now.getMinutes() + 1440) % 1440
  const hours = Math.floor(left / 60)
  return (
    <p className="pb-3 text-right">
      <span className="block text-muted-foreground">Until the next one</span>
      <span className="type-display text-6xl text-brand-text tabular-nums">
        {hours > 0 && `${hours} h `}
        {left % 60} min
      </span>
    </p>
  )
}

/** A live value: the sentence names a time, and the line carries how far away it is. */
export function NightBoat() {
  return (
    <HeroStatement
      statement="The night boat to Garrow leaves at 21:40 every evening, with room for dogs, bicycles and people who decide late."
      standing={<UntilTheBoat />}
      action={
        <a href="#tonight" className={buttonVariants({ size: 'lg' })}>
          Book the next boat
        </a>
      }
    >
      <p>Eight cabins, chairs that lie flat, and a kitchen that stays open until we dock at 06:15.</p>
      <p>From £34. Dogs travel free, next to you.</p>
    </HeroStatement>
  )
}

/** Only the sentence. Enough for a person or a very small tool. */
export function OnlyTheSentence() {
  return (
    <HeroStatement statement="Ines Falk tunes pianos in Pell and on the islands, on weekdays, with her own boat." />
  )
}
