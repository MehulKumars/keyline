import { HeroMedia } from '@/components/blocks/hero-media'
import { buttonVariants } from '@/components/ui/button'

const mix = (brand: number, light = 0) =>
  `color-mix(in oklab, color-mix(in oklab, var(--foreground) ${light}%, var(--background)), var(--brand) ${brand}%)`

/** Stands in for a real still: a lighthouse at night, drawn from the theme's own colours. */
function Coast() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="coast-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(2)} />
          <stop offset="1" stopColor={mix(26, 6)} />
        </linearGradient>
        <linearGradient id="coast-beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="var(--brand)" stopOpacity="0.75" />
          <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#coast-sky)" />
      {Array.from({ length: 46 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 397 + 60) % 1600}
          cy={(i * i * 31 + 40) % 380}
          r={i % 7 === 0 ? 2.2 : 1.2}
          fill="var(--foreground)"
          opacity={0.25 + (i % 5) * 0.12}
        />
      ))}
      <path d="M1236 268 160 96v210Z" fill="url(#coast-beam)" opacity="0.55" />
      <path
        d="M0 610c180-60 300-34 460-74s250-92 420-70 300 96 460 82 190-60 260-66v218H0Z"
        fill={mix(16, 5)}
      />
      <path d="M0 660h1600v240H0Z" fill={mix(12, 2)} />
      {Array.from({ length: 30 }, (_, i) => (
        <path
          key={i}
          d={`M${(i * 233) % 1500} ${676 + i * 7}h${40 + ((i * 71) % 190)}`}
          stroke="var(--brand)"
          strokeWidth="2"
          opacity={0.32 - i * 0.008}
        />
      ))}
      <path d="M920 760c60-90 150-150 260-160s240 30 420-10v310H860c-10-60 20-90 60-140Z" fill={mix(3)} />
      <path d="M1206 604l14-300h36l14 300Z" fill={mix(34, 22)} />
      <path d="M1238 304h18l14 300h-32Z" fill={mix(10, 6)} />
      <path d="M1211 500l2-44h52l2 44Zm5-108 2-44h42l2 44Z" fill={mix(6, 2)} />
      <path d="M1210 292h56v14h-56Z" fill={mix(8, 4)} />
      <path d="M1220 250h36v42h-36Z" fill="var(--brand)" />
      <path d="M1214 250c4-22 44-22 48 0Z" fill={mix(8, 4)} />
      <path d="M1300 598v-52l34-26 34 26v52Z" fill={mix(6, 3)} />
      <path d="M1326 556h14v18h-14Z" fill="var(--brand)" opacity="0.8" />
    </svg>
  )
}

export function GamePage() {
  return (
    <HeroMedia
      media={<Coast />}
      calm="left"
      title="Saltmark"
      facts={['Out in October', 'Windows and Steam Deck', 'About six hours']}
      action={
        <>
          <a href="#wishlist" className={buttonVariants({ size: 'lg' })}>
            Add to wishlist
          </a>
          <a href="#trailer" className={buttonVariants({ size: 'lg', variant: 'ghost' })}>
            Watch the trailer
          </a>
        </>
      }
    >
      <p>
        You keep the light on Saltmark Point through one winter. The ships answer. Not all of them are on the
        chart.
      </p>
    </HeroMedia>
  )
}
