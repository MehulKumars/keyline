import { Compare } from '@/components/motion/compare'

const lines = [
  ['Sanding and oiling, 38 m²', '€1,140'],
  ['Two replaced boards', '€96'],
  ['Skirting, 24 m', '€312'],
]

function Invoice({ theme }: { theme: string }) {
  return (
    <div data-theme={theme} className="light h-full bg-sunken p-6 font-sans text-foreground sm:p-10">
      <div className="panel mx-auto grid max-w-sm gap-4 p-5">
        <p className="type-display text-2xl">Invoice 2041</p>
        <ul className="grid gap-2 text-sm">
          {lines.map(([what, price]) => (
            <li key={what} className="flex justify-between gap-4">
              <span>{what}</span>
              <span className="tabular-nums">{price}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-border border-t pt-3 font-semibold">
          Total <span className="tabular-nums">€1,548</span>
        </p>
        <span className="grid h-10 place-items-center rounded-md bg-brand font-medium text-brand-foreground text-sm">
          Pay by bank transfer
        </span>
      </div>
    </div>
  )
}

/** The same screen in two themes. Both sides are real parts, not pictures. */
export function TwoThemes() {
  return (
    <Compare
      className="w-full max-w-xl"
      before={<Invoice theme="chalkline" />}
      after={<Invoice theme="lino" />}
      beforeLabel="Chalkline"
      afterLabel="Lino"
    />
  )
}

function Floor({ restored }: { restored: boolean }) {
  return (
    <svg
      viewBox="0 0 480 260"
      className="block w-full"
      role="img"
      aria-label={restored ? 'Oiled floor' : 'Worn floor'}
    >
      <rect width="480" height="260" className={restored ? 'fill-warning-line' : 'fill-muted'} />
      <g className={restored ? 'stroke-warning-text' : 'stroke-input'} fill="none">
        {[0, 52, 104, 156, 208, 260].map((y) => (
          <path key={y} d={`M0 ${y}H480`} strokeWidth="2" />
        ))}
        {[120, 310, 60, 250, 400].map((x, i) => (
          <path key={x} d={`M${x} ${i * 52}v52`} strokeWidth="2" />
        ))}
        {[14, 27, 40, 66, 80, 93, 118, 131, 145, 170, 183, 196, 222, 236, 249].map((y, i) => (
          <path
            key={y}
            opacity=".45"
            d={`M0 ${y}c${60 + i * 7} ${i % 2 ? 9 : -8} ${130 + i * 5} ${i % 3 ? -7 : 8} 240 0s150 ${i % 2 ? -6 : 7} 240 0`}
          />
        ))}
        {!restored && (
          <path
            d="m60 40 90 18M180 120l70-22 30 14M330 60l64 40M90 210l120-14M352 190l80 22"
            strokeWidth="3"
          />
        )}
      </g>
    </svg>
  )
}

export function WornFloor() {
  return (
    <Compare
      className="w-full max-w-xl"
      before={<Floor restored={false} />}
      after={<Floor restored />}
      defaultValue={38}
    />
  )
}
