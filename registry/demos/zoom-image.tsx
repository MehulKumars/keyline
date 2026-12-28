import { ZoomImage } from '@/components/motion/zoom-image'

const [WIDE, HIGH, CELL] = [48, 36, 10]

/** An eight-petal star repeats every 24 stitches, with a small diamond where four of them meet. */
function dark(x: number, y: number) {
  const [dx, dy] = [Math.abs((x % 24) - 12), Math.abs((y % 24) - 12)]
  const [a, b] = [Math.max(dx, dy), Math.min(dx, dy)]
  const petal = b > 0 && b < a && b <= 12 - a
  return petal || 12 - dx + (12 - dy) <= 3
}

const stitches = Array.from({ length: WIDE * HIGH }, (_, i) => [i % WIDE, Math.floor(i / WIDE)] as const)
  .filter(([x, y]) => dark(x, y))
  .map(([x, y]) => `M${x * CELL} ${y * CELL}h${CELL}v${CELL}h-${CELL}z`)
  .join('')

const lines = (every: number) =>
  Array.from({ length: WIDE / every + 1 }, (_, i) => `M${i * every * CELL} 0v${HIGH * CELL}`).join('') +
  Array.from({ length: HIGH / every + 1 }, (_, i) => `M0 ${i * every * CELL}h${WIDE * CELL}`).join('')

function Chart() {
  return (
    <svg viewBox="-10 -10 520 392" role="img" aria-label="Knitting chart, 48 stitches wide and 36 rows high">
      <rect x="-10" y="-10" width="520" height="392" className="fill-card" />
      <path d={stitches} className="fill-brand" />
      <path d={lines(1)} className="stroke-border" strokeWidth="0.5" />
      <path d={lines(12)} className="stroke-foreground" strokeWidth="1" />
      {Array.from({ length: HIGH }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: rows never move
        <text key={i} x="485" y={(HIGH - i) * CELL - 2.5} fontSize="7" className="fill-muted-foreground">
          {i + 1}
        </text>
      ))}
      {Array.from({ length: WIDE / 4 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stitches never move
        <text
          key={i}
          x={(WIDE - (i + 1) * 4) * CELL + 5}
          y={HIGH * CELL + 10}
          textAnchor="middle"
          fontSize="7"
          className="fill-muted-foreground"
        >
          {(i + 1) * 4}
        </text>
      ))}
    </svg>
  )
}

/** Too fine to follow on the page, and you need both hands for the wool. */
export function MittenChart() {
  return (
    <article className="grid w-full max-w-lg gap-4">
      <div className="grid gap-1">
        <h3 className="font-semibold text-lg">Star mittens, back of the hand</h3>
        <p className="text-muted-foreground">
          Read the chart from the bottom right. Every square is one stitch, filled ones in the second colour.
          Catch the resting yarn behind the work at least every five stitches.
        </p>
      </div>
      <ZoomImage
        name="Chart for the back of the hand"
        caption="48 stitches, 36 rows"
        className="image-edge overflow-clip"
      >
        <Chart />
      </ZoomImage>
      <p className="text-muted-foreground text-sm">Needles 2.5 mm. 32 stitches make 10 cm.</p>
    </article>
  )
}
