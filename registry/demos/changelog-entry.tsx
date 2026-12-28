import { ChangelogEntry } from '@/components/blocks/changelog-entry'

const LAND = [
  'fill-info-soft stroke-info-line',
  'fill-info-soft stroke-info-line',
  'fill-success-soft stroke-success-line',
  'fill-success-soft stroke-success-line',
  'fill-success-line stroke-success',
  'fill-warning-soft stroke-warning-line',
]

/** A hex map, with the range of a lantern marked. */
function HexMap() {
  const size = 34
  const w = size * Math.sqrt(3)
  const cells = Array.from({ length: 7 * 15 }, (_, i) => {
    const row = Math.floor(i / 15)
    const col = i % 15
    const n = Math.sin(col * 0.62 + row * 0.35) + Math.cos(row * 0.9 - col * 0.28) + 2
    return { x: col * w + (row % 2) * (w / 2), y: row * size * 1.5, land: LAND[Math.floor((n / 4) * 5.99)] }
  })
  const lamp = { x: 8 * w, y: 4 * size * 1.5 }
  return (
    <svg
      viewBox="20 16 780 290"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A map of hexagons with sea, meadow, forest and sand. Three rings around a lantern are lit."
      className="block h-56 w-full bg-sunken sm:h-72"
    >
      {cells.map((c) => {
        const far = Math.round(Math.hypot(c.x - lamp.x, c.y - lamp.y) / w)
        const points = Array.from({ length: 6 }, (_, k) => {
          const a = (Math.PI / 180) * (60 * k - 30)
          return `${c.x + (size - 1.5) * Math.cos(a)},${c.y + (size - 1.5) * Math.sin(a)}`
        }).join(' ')
        return (
          <g key={`${c.x}-${c.y}`}>
            <polygon points={points} className={c.land} />
            {far > 2 && <polygon points={points} className="fill-overlay" />}
          </g>
        )
      })}
      <circle cx={lamp.x} cy={lamp.y} r="9" className="fill-foreground" />
      <circle cx={lamp.x} cy={lamp.y} r="15" className="fill-none stroke-foreground" strokeWidth="2" />
    </svg>
  )
}

/** Two entries of a map editor for tabletop games. The newer one has a picture. */
export function MapEditor() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <ChangelogEntry
        version="2.4"
        date="11 December 2026"
        dateTime="2026-12-11"
        title="Light that stops at walls"
        media={<HexMap />}
        changes={[
          {
            kind: 'added',
            items: [
              'Lanterns, torches and moonlight, each with its own range',
              'Doors that let light through when open',
            ],
          },
          { kind: 'changed', items: ['Fog now lifts one hex at a time instead of a whole room'] },
          { kind: 'fixed', items: ['Printing a map wider than A3 no longer cuts the last column'] },
        ]}
      >
        <p>
          Put a lantern on the map and only the hexes it reaches are shown to the players. Walls and closed
          doors stop it. You still see everything.
        </p>
      </ChangelogEntry>
      <ChangelogEntry
        version="2.3.1"
        date="28 November 2026"
        dateTime="2026-11-28"
        title="A small repair for shared maps"
        changes={[
          {
            kind: 'fixed',
            items: [
              'Two people moving the same token at once no longer leaves two of them behind',
              'Undo works again after someone else has joined',
            ],
          },
        ]}
      />
    </div>
  )
}
