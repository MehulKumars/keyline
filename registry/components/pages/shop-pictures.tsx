import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Drawings for the example shop. They use theme colours only, so they change with the theme. */
const GROUND = {
  soft: 'bg-brand-soft',
  brand: 'bg-brand',
  plain: 'bg-secondary',
}

function Drawing({
  label,
  ground = 'plain',
  className,
  children,
}: {
  label: string
  ground?: keyof typeof GROUND
  className?: string
  children: ReactNode
}) {
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid slice"
      className={cn('block size-full', GROUND[ground], className)}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

export type Finish = 'black' | 'yellow' | 'steel'
const FINISH: Record<Finish, string> = {
  black: 'fill-foreground stroke-foreground',
  yellow: 'fill-brand stroke-brand',
  steel: 'fill-border-strong stroke-border-strong',
}

/** One long coat hook, screwed to the wall. */
export function CoatHook({ finish = 'black', ground }: { finish?: Finish; ground?: keyof typeof GROUND }) {
  return (
    <Drawing
      label={`A long coat hook in ${finish}`}
      ground={ground ?? (finish === 'yellow' ? 'plain' : 'soft')}
    >
      <g className={FINISH[finish]}>
        <rect x="172" y="62" width="56" height="190" rx="28" strokeWidth="0" />
        <path d="M200 214v58c0 62 88 62 88 0v-22" fill="none" strokeWidth="26" />
        <path d="M200 150c0 40 62 34 62-10" fill="none" strokeWidth="20" />
        <circle cx="288" cy="240" r="21" strokeWidth="0" />
        <circle cx="262" cy="134" r="16" strokeWidth="0" />
      </g>
      <g className="fill-background stroke-foreground" strokeWidth="4">
        <circle cx="200" cy="94" r="11" />
        <path d="m193 101 14-14" />
        <circle cx="200" cy="222" r="11" />
        <path d="M190 222h20" />
      </g>
    </Drawing>
  )
}

/** The same hook from the side, with its sizes written on it. */
export function CoatHookSide({ height = '140 mm' }: { height?: string }) {
  return (
    <Drawing label={`The hook from the side, ${height} high`} ground="plain">
      <path d="M0 0h96v400H0z" className="fill-border" />
      <path d="M96 0v400" className="stroke-border-strong" strokeWidth="3" />
      <g className="fill-foreground stroke-foreground">
        <path d="M96 74h18v196H96z" strokeWidth="0" />
        <path d="M112 236c0 70 104 66 104-14" fill="none" strokeWidth="22" />
        <path d="M112 140c10 34 62 28 62-12" fill="none" strokeWidth="17" />
        <circle cx="216" cy="216" r="18" strokeWidth="0" />
        <circle cx="174" cy="124" r="14" strokeWidth="0" />
      </g>
      <g className="stroke-muted-foreground" strokeWidth="2.5" fill="none">
        <path d="M282 74v212M268 74h28M268 286h28" />
      </g>
      <text x="300" y="188" className="fill-foreground font-medium" fontSize="22">
        {height}
      </text>
      <path d="M34 110h70M34 250h70" className="stroke-muted-foreground" strokeWidth="7" />
    </Drawing>
  )
}

/** The hook at work, holding a coat. */
export function CoatOnHook() {
  return (
    <Drawing label="A heavy yellow raincoat hanging on the hook" ground="soft">
      <path
        d="M200 96c-20 0-34 12-42 30l-62 40-26 168h50l14-92v132h132V242l14 92h50l-26-168-62-40c-8-18-22-30-42-30Z"
        className="fill-brand stroke-foreground"
        strokeWidth="6"
      />
      <path d="M200 134v240" className="stroke-foreground" strokeWidth="5" />
      <path d="M160 126c10 22 70 22 80 0" className="fill-foreground stroke-foreground" strokeWidth="5" />
      <g className="fill-foreground">
        <circle cx="214" cy="190" r="6" />
        <circle cx="214" cy="240" r="6" />
        <circle cx="214" cy="290" r="6" />
      </g>
      <path d="M146 288h32M226 316h28" className="stroke-foreground" strokeWidth="5" />
      <rect x="188" y="20" width="24" height="58" rx="12" className="fill-foreground" />
      <path d="M200 70v14c0 18 26 18 26 0" fill="none" className="stroke-foreground" strokeWidth="9" />
    </Drawing>
  )
}

export function PegRail() {
  return (
    <Drawing label="A wooden rail with four pegs, one holding a brush" ground="plain">
      <rect x="-10" y="128" width="420" height="58" className="fill-card stroke-foreground" strokeWidth="5" />
      <path
        d="M20 146h90M140 168h120M290 150h80"
        className="stroke-border-strong"
        strokeWidth="3"
        fill="none"
      />
      {[60, 154, 248, 342].map((x) => (
        <g key={x} className="fill-brand stroke-foreground" strokeWidth="5">
          <circle cx={x} cy="157" r="17" />
          <circle cx={x} cy="157" r="5" className="fill-foreground" strokeWidth="0" />
        </g>
      ))}
      <path
        d="M154 170c-12 18-12 26 0 34 12-8 12-16 0-34Z"
        fill="none"
        className="stroke-foreground"
        strokeWidth="4"
      />
      <rect x="145" y="202" width="18" height="78" rx="9" className="fill-foreground" />
      <path d="M124 278h60l8 62h-76Z" className="fill-brand stroke-foreground" strokeWidth="5" />
      <path d="M136 298v40M154 298v40M172 298v40" className="stroke-foreground" strokeWidth="4" />
    </Drawing>
  )
}

export function Twine() {
  return (
    <Drawing label="A ball of cotton twine with a loose end" ground="brand">
      <circle cx="190" cy="196" r="112" className="fill-card stroke-foreground" strokeWidth="6" />
      <g fill="none" className="stroke-foreground" strokeWidth="4.5">
        <path d="M92 148c60-40 140-30 196 22M82 178c70-38 154-22 212 34M80 208c70-34 150-14 204 46M88 240c60-26 130-6 176 44M106 270c44-14 90 0 124 32" />
        <path d="M150 92c-20 40-22 84-4 128M182 85c-22 48-22 90-6 142M216 88c-20 44-22 84-10 128" />
      </g>
      <path
        d="M266 276c30 40 70 12 54-14s-54 10-26 44 74 22 116 26"
        fill="none"
        className="stroke-foreground"
        strokeWidth="6"
      />
    </Drawing>
  )
}

export function Pegs() {
  return (
    <Drawing label="Three clothes pegs on a line" ground="soft">
      <path d="M-10 132c140 34 280 34 420 0" fill="none" className="stroke-foreground" strokeWidth="5" />
      {[
        [92, 78, -4],
        [196, 88, 2],
        [300, 78, 6],
      ].map(([x = 0, y = 0, turn = 0], i) => (
        <g key={x} transform={`rotate(${turn} ${x} ${y})`} className="stroke-foreground" strokeWidth="5">
          <path d={`M${x - 22} ${y}h18v212l-10 14-8-14Z`} className={i === 1 ? 'fill-brand' : 'fill-card'} />
          <path d={`M${x + 22} ${y}h-18v212l10 14 8-14Z`} className={i === 1 ? 'fill-brand' : 'fill-card'} />
          <path d={`M${x - 28} ${y + 92}h56M${x - 28} ${y + 104}h56`} fill="none" />
        </g>
      ))}
    </Drawing>
  )
}

export function Bracket() {
  return (
    <Drawing label="A shelf bracket under a shelf with two jars" ground="plain">
      <path d="M96 40v330" className="stroke-border-strong" strokeWidth="4" />
      <rect x="96" y="172" width="270" height="22" className="fill-card stroke-foreground" strokeWidth="5" />
      <path
        d="M104 196h210M108 196v150M112 330C190 318 288 270 300 200"
        fill="none"
        className="stroke-foreground"
        strokeWidth="16"
      />
      <g className="stroke-foreground" strokeWidth="5">
        <rect x="168" y="94" width="62" height="78" rx="10" className="fill-brand" />
        <path d="M176 82h46v12h-46z" className="fill-foreground" />
        <rect x="248" y="116" width="50" height="56" rx="9" className="fill-card" />
        <path d="M254 105h38v11h-38z" className="fill-foreground" />
      </g>
    </Drawing>
  )
}

export function SHooks() {
  return (
    <Drawing label="Three S-hooks on a bar, one with a ladle" ground="soft">
      <path d="M-10 92h420" className="stroke-border-strong" strokeWidth="18" />
      {[90, 200, 310].map((x) => (
        <path
          key={x}
          d={`M${x - 20} 108c-4-46 44-46 40-4-3 30-40 44-40 78 0 40 46 38 42-2`}
          fill="none"
          className="stroke-foreground"
          strokeWidth="11"
        />
      ))}
      <path d="M200 198v96" className="stroke-brand" strokeWidth="13" />
      <circle cx="200" cy="200" r="10" fill="none" className="stroke-brand" strokeWidth="7" />
      <path d="M154 290h92c0 62-92 62-92 0Z" className="fill-brand stroke-foreground" strokeWidth="5" />
    </Drawing>
  )
}

export function PictureNails() {
  return (
    <Drawing label="A small picture on a wire over one nail" ground="plain">
      <path d="M200 84 104 184M200 84l96 100" className="stroke-muted-foreground" strokeWidth="4" />
      <path d="M200 84l16-22" className="stroke-foreground" strokeWidth="9" />
      <circle cx="218" cy="59" r="10" className="fill-foreground" />
      <rect
        x="82"
        y="180"
        width="236"
        height="164"
        className="fill-card stroke-foreground"
        strokeWidth="12"
      />
      <path d="M94 306c50-60 80-50 110-18s60 10 102-34v78H94Z" className="fill-brand" />
      <circle cx="256" cy="226" r="16" className="fill-foreground" />
    </Drawing>
  )
}
