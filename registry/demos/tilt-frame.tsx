import { TiltFrame } from '@/components/motion/tilt-frame'

/** One picture on the page may do this. Move the pointer over it. */
export function Poster() {
  return (
    <TiltFrame className="w-64">
      <svg
        viewBox="0 0 240 320"
        className="block w-full rounded-lg shadow-md"
        role="img"
        aria-label="Poster: Night swim, 21 August"
      >
        <rect width="240" height="320" className="fill-brand" />
        <circle cx="170" cy="78" r="34" className="fill-brand-foreground" />
        {[150, 172, 194, 216, 238].map((y, i) => (
          <path
            key={y}
            d={`M-10 ${y}q32 ${-14 + i * 2} 65 0t65 0 65 0 65 0v${320 - y}h-260z`}
            className="fill-overlay"
            opacity={0.5 + i * 0.1}
          />
        ))}
        <text x="20" y="276" className="fill-brand-foreground font-semibold text-2xl">
          Night swim
        </text>
        <text x="20" y="298" className="fill-brand-foreground text-sm">
          21 August, from the old pier
        </text>
      </svg>
    </TiltFrame>
  )
}
