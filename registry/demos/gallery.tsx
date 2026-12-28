import { Gallery } from '@/components/blocks/gallery'

const [W, H] = [30, 20]

/** Draws a dungeon from a number, so these are real maps and not grey boxes. */
function Dungeon({
  seed,
  water,
  title,
  whole,
}: {
  seed: number
  water?: boolean
  title: string
  whole?: boolean
}) {
  let s = seed * 7919
  const roll = (n: number) => {
    s = (s * 48271) % 2147483647
    return s % n
  }
  const floor = new Set<string>()
  const pool = new Set<string>()
  const rooms = Array.from({ length: 9 }, () => {
    const [w, h] = [3 + roll(6), 3 + roll(4)]
    return { x: 1 + roll(W - w - 2), y: 1 + roll(H - h - 2), w, h }
  })
  const fill = (set: Set<string>, x: number, y: number, w: number, h: number) => {
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) set.add(`${i},${j}`)
  }
  rooms.forEach((r, i) => {
    fill(floor, r.x, r.y, r.w, r.h)
    const next = rooms[i + 1]
    if (!next) return
    const [ax, ay] = [r.x + (r.w >> 1), r.y + (r.h >> 1)]
    const [bx, by] = [next.x + (next.w >> 1), next.y + (next.h >> 1)]
    fill(floor, Math.min(ax, bx), ay, Math.abs(ax - bx) + 1, 1)
    fill(floor, bx, Math.min(ay, by), 1, Math.abs(ay - by) + 1)
  })
  if (water)
    for (let j = 0; j < H; j++) fill(pool, Math.round(W * 0.62 + Math.sin(j / 3 + seed) * 2.4), j, 3, 1)
  const has = (x: number, y: number) => floor.has(`${x},${y}`)
  const cells = [...floor].map((c) => c.split(',').map(Number) as [number, number])
  const square = (list: [number, number][]) => list.map(([x, y]) => `M${x} ${y}h1v1h-1Z`).join('')
  const walls = cells
    .map(([x, y]) =>
      [
        !has(x, y - 1) && `M${x} ${y}h1`,
        !has(x, y + 1) && `M${x} ${y + 1}h1`,
        !has(x - 1, y) && `M${x} ${y}v1`,
        !has(x + 1, y) && `M${x + 1} ${y}v1`,
      ]
        .filter(Boolean)
        .join(''),
    )
    .join('')
  // Rooms can overlap. A number too close to another one is left out.
  const named = rooms.filter((r, i) =>
    rooms
      .slice(0, i)
      .every((o) => Math.hypot(o.x + o.w / 2 - r.x - r.w / 2, o.y + o.h / 2 - r.y - r.h / 2) > 4),
  )
  const id = `rock-${seed}`
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={`xMidYMid ${whole ? 'meet' : 'slice'}`}
      role="img"
      aria-label={title}
    >
      <defs>
        <pattern id={id} width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <path d="M0 0v0.5" className="stroke-border-strong" strokeWidth="0.09" />
        </pattern>
      </defs>
      <rect width={W} height={H} className="fill-sunken" />
      <path d={walls} stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="square" className="fill-none" />
      {water && (
        <path
          d={square([...pool].map((c) => c.split(',').map(Number) as [number, number]))}
          className="fill-brand-line"
        />
      )}
      <path d={square(cells)} className="fill-background" />
      {water && (
        <path d={square(cells.filter(([x, y]) => pool.has(`${x},${y}`)))} className="fill-brand-soft" />
      )}
      <path d={square(cells)} className="fill-none stroke-border" strokeWidth="0.05" />
      <path d={walls} className="fill-none stroke-foreground" strokeWidth="0.2" strokeLinecap="square" />
      {named.map((r, i) => (
        <text
          key={i}
          x={r.x + r.w / 2}
          y={r.y + r.h / 2 + 0.36}
          textAnchor="middle"
          fontSize="1.05"
          className="fill-foreground font-semibold"
        >
          {i + 1}
        </text>
      ))}
    </svg>
  )
}

export function Maps() {
  const map = (
    title: string,
    note: string,
    seed: number,
    size?: 'large' | 'wide' | 'tall',
    water?: boolean,
  ) => ({
    title,
    note,
    size,
    picture: <Dungeon seed={seed} water={water} title={title} />,
    large: <Dungeon seed={seed} water={water} title={title} whole />,
  })
  return (
    <Gallery
      title="Drawn in Flagstone"
      pictures={[
        map(
          'The drowned priory',
          'A river runs through the nave. It floods at high tide.',
          12,
          'large',
          true,
        ),
        map('Tollkeeper’s cellar', 'A short first evening for three players.', 5),
        map('Under the mill', 'The wheel pit is the only dry way across.', 21, 'tall', true),
        map('Salt stores', 'Long halls, few doors, good for a chase.', 33),
        map('The clerk’s way out', 'Made for running, with a loop at each end.', 8, 'wide'),
        map('Quarry rooms', 'Six floors. This is the third.', 17, 'wide'),
      ]}
    />
  )
}
