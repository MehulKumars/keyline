import { Specs } from '@/components/blocks/specs'
import { Link } from '@/components/ui/link'

/** One measured line with its length. */
function Size({ x1, y1, x2, y2, text }: { x1: number; y1: number; x2: number; y2: number; text: string }) {
  const flat = y1 === y2
  return (
    <g className="stroke-muted-foreground">
      <path
        d={
          flat
            ? `M${x1} ${y1 - 4}v8M${x1} ${y1}H${x2}M${x2} ${y2 - 4}v8`
            : `M${x1 - 4} ${y1}h8M${x1} ${y1}V${y2}M${x2 - 4} ${y2}h8`
        }
      />
      <text
        x={flat ? (x1 + x2) / 2 : x1 + 10}
        y={flat ? y1 + 17 : (y1 + y2) / 2 + 4}
        textAnchor={flat ? 'middle' : 'start'}
        fontSize="12"
        className="fill-foreground stroke-none"
      >
        {text}
      </text>
    </g>
  )
}

function Drawing() {
  return (
    <div className="grid justify-items-center gap-x-10 gap-y-6 rounded-xl bg-sunken px-4 py-8 sm:grid-cols-2 sm:px-10 sm:py-12">
      <svg
        viewBox="0 0 260 210"
        role="img"
        aria-label="Front view, 74 mm wide and 118 mm high"
        className="w-full max-w-sm"
      >
        <rect
          x="74"
          y="16"
          width="96"
          height="152"
          rx="14"
          className="fill-background stroke-foreground"
          strokeWidth="1.5"
        />
        <circle cx="122" cy="58" r="21" className="fill-none stroke-foreground" strokeWidth="1.5" />
        <circle cx="122" cy="58" r="11" className="fill-foreground" />
        <circle cx="118" cy="54" r="3" className="fill-background" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={102 + i * 8} cy="96" r="1.8" className="fill-foreground" />
        ))}
        <circle cx="122" cy="146" r="4" className="fill-brand" />
        <Size x1={74} y1={184} x2={170} y2={184} text="74 mm" />
        <Size x1={188} y1={16} x2={188} y2={168} text="118 mm" />
      </svg>
      <svg
        viewBox="0 0 260 210"
        role="img"
        aria-label="Side view, 38 mm deep with a hook of 21 mm"
        className="w-full max-w-sm"
      >
        <path
          d="M100 16h30a12 12 0 0 1 12 12v128a12 12 0 0 1-12 12h-30Z"
          className="fill-background stroke-foreground"
          strokeWidth="1.5"
        />
        <path d="M142 38h8v40h-8" className="fill-background stroke-foreground" strokeWidth="1.5" />
        <path
          d="M100 34H78a6 6 0 0 0-6 6v34"
          className="fill-none stroke-foreground"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M100 120h42" className="stroke-border-strong" strokeDasharray="3 3" />
        <Size x1={100} y1={184} x2={142} y2={184} text="38 mm" />
        <Size x1={166} y1={120} x2={166} y2={168} text="Battery" />
      </svg>
    </div>
  )
}

export function NestBoxCamera() {
  return (
    <Specs
      title="Perch, the nest box camera"
      picture={<Drawing />}
      action={<Link href="#drawing">Download the drawing for your own box</Link>}
      facts={[
        { name: 'Weight', value: '162 g with battery' },
        { name: 'Material', value: 'Recycled ABS, brass hook' },
        { name: 'Picture', value: '1080p, 25 frames a second' },
        { name: 'In the dark', value: 'Infrared that birds cannot see' },
        { name: 'Sound', value: 'One microphone, facing down' },
        { name: 'Battery', value: 'About 6 weeks, recorded on movement' },
        { name: 'Charging', value: 'USB-C, 3 hours' },
        { name: 'Storage', value: 'microSD up to 512 GB, not in the box' },
        { name: 'Range', value: '30 m to your router through one wall' },
        { name: 'Weather', value: 'IP65, from −15 to 45 °C' },
      ]}
    />
  )
}
