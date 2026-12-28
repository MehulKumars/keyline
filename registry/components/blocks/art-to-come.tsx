import { type CSSProperties, useId } from 'react'
import { cn } from '@/lib/cn'
import { random } from '@/lib/surface'

/** A tone between the page (0) and the text colour (100). */
const tone = (n: number) => `color-mix(in oklab, var(--background), var(--foreground) ${n}%)`

export interface ArtToComeProps {
  /** What belongs here, such as "Key art goes here". */
  label?: string
  /** Size and format, for the person who will draw it. */
  note?: string
  /** Another number is another place: the door moves and the hills change. */
  seed?: number
  className?: string
}

/**
 * Stands where a picture will be: hills at night and one open door, in the colours of the theme.
 * It says that it is a stand-in, so nobody ships it by mistake.
 */
export function ArtToCome({ label, note, seed = 0, className }: ArtToComeProps) {
  const id = useId()
  const next = random(seed + 11)
  const ridge = (base: number, rise: number, step: number) => {
    let d = `M0 900V${base}`
    for (let x = step; x <= 1600; x += step)
      d += `L${x - step * next() * 0.5} ${base - rise * next()}L${x} ${base}`
    return `${d}V900Z`
  }
  const far = ridge(400, 190, 200)
  const near = ridge(470, 90, 320)
  // The first one stands in the middle, where every crop shows it. The others wander.
  const x = seed ? 420 + next() * 760 : 800
  const h = seed ? 130 + next() * 170 : 210
  const w = h * 0.46
  const foot = 500 + (h - 130) * 0.35
  const glow: CSSProperties = { stopColor: 'var(--brand)' }
  return (
    <div
      data-slot="art-to-come"
      className={cn('relative size-full overflow-hidden bg-background', className)}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden className="size-full">
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: tone(2) }} />
            <stop offset="0.55" style={{ stopColor: tone(16) }} />
          </linearGradient>
          <radialGradient id={`${id}g`}>
            <stop offset="0" style={glow} stopOpacity="0.38" />
            <stop offset="1" style={glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={glow} stopOpacity="0.5" />
            <stop offset="1" style={glow} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill={`url(#${id}s)`} />
        <path d={far} style={{ fill: tone(11) }} />
        <path d={near} style={{ fill: tone(7) }} />
        <circle cx={x} cy={foot - h * 0.5} r={h * 1.7} fill={`url(#${id}g)`} />
        {/* Light on the ground, wider the further it gets. */}
        <path
          d={`M${x - w / 2} ${foot}H${x + w / 2}L${x + w * 2.1} ${foot + h * 1.5}H${x - w * 1.5}Z`}
          fill={`url(#${id}l)`}
        />
        <rect x={x - w / 2} y={foot - h} width={w} height={h} className="fill-brand" />
        <path
          d={`M${x - w / 2 - 5} ${foot}V${foot - h - 5}H${x + w / 2 + 5}V${foot}`}
          fill="none"
          strokeWidth="10"
          style={{ stroke: tone(3) }}
        />
        {/* The door itself, pushed open into the room behind it. */}
        <path
          d={`M${x - w / 2} ${foot - h}L${x - w * 0.2} ${foot - h * 0.94}V${foot - h * 0.05}L${x - w / 2} ${foot}Z`}
          style={{ fill: tone(5) }}
        />
      </svg>
      {(label || note) && (
        <p className="absolute inset-x-4 top-[13%] text-center text-sm">
          <span className="block font-medium">{label}</span>
          <span className="block text-muted-foreground">{note}</span>
        </p>
      )}
    </div>
  )
}
