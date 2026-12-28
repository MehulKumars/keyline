'use client'

import { type CSSProperties, useEffect, useId, useRef } from 'react'
import { cn } from '@/lib/cn'

/*
 * Drawn scenes for game pages, in the tones of the theme and one light. They are made for dark
 * mode, so they switch themselves to it. Replace them with your own key art or a Loop video.
 */

/** A tone between the background (0) and the text colour (100). */
const tone = (n: number): CSSProperties => ({
  fill: `color-mix(in oklab, var(--background), var(--foreground) ${n}%)`,
})
const line = (n: number, width = 2): CSSProperties => ({
  fill: 'none',
  stroke: `color-mix(in oklab, var(--background), var(--foreground) ${n}%)`,
  strokeWidth: width,
})
const stop = (n: number, opacity = 1): CSSProperties => ({
  stopColor: `color-mix(in oklab, var(--background), var(--foreground) ${n}%)`,
  stopOpacity: opacity,
})

/** The same numbers every time, so the picture never changes between visits. */
function dice(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export interface SceneProps {
  /** Describe the picture. Leave it out when the page already says it. */
  label?: string
  className?: string
}

function Frame({ label, className, children }: SceneProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('dark block size-full bg-background', className)}
    >
      <style href="kl-scene" precedence="default">
        {
          '@keyframes kl-flicker{0%,100%{opacity:1}7%{opacity:.86}9%{opacity:1}41%{opacity:.93}44%{opacity:.7}45%{opacity:.98}72%{opacity:.88}}@keyframes kl-mist{from{transform:translateX(-4%)}to{transform:translateX(4%)}}@keyframes kl-run{to{transform:translateX(-1600px)}}@keyframes kl-bob{from{transform:translateY(-5px) rotate(-1.2deg)}to{transform:translateY(5px) rotate(1.2deg)}}'
        }
      </style>
      {children}
    </svg>
  )
}

/** A spruce, as wide as it needs to be. */
const spruce = (x: number, base: number, h: number) => {
  const w = h * 0.34
  return `M${x} ${base - h}L${x + w * 0.3} ${base - h * 0.62}H${x + w * 0.16}L${x + w * 0.44} ${base - h * 0.32}H${x + w * 0.24}L${x + w * 0.6} ${base}H${x - w * 0.6}L${x - w * 0.24} ${base - h * 0.32}H${x - w * 0.44}L${x - w * 0.16} ${base - h * 0.62}H${x - w * 0.3}Z`
}

const HILL = 'M0 700C300 640 520 560 800 540S1300 560 1600 660V900H0Z'
const HOUSE = 'M640 560V400H610L720 296 748 322V270H782V354L830 400H806V330L930 236 1054 330V400H1030V566Z'

/** Window centres on the front of the house: x, y, wide, high. */
const WINDOWS = [
  [690, 430, 36, 52],
  [690, 506, 36, 40],
  [880, 340, 34, 46],
  [980, 340, 34, 46],
  [880, 440, 34, 56],
  [980, 440, 34, 56],
] as const

function HouseLayer({ lit }: { lit?: boolean }) {
  const id = useId()
  const up = lit ? 20 : 0
  const roll = dice(41)
  const back = Array.from({ length: 34 }, (_, i) =>
    spruce(i * 50 + roll() * 30, 640 - Math.sin(i / 5) * 40, 110 + roll() * 110),
  )
  const front = [
    spruce(60, 900, 520),
    spruce(190, 900, 380),
    spruce(1420, 900, 440),
    spruce(1560, 900, 600),
    spruce(310, 880, 230),
    spruce(1290, 890, 260),
  ]
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop(1)} />
          <stop offset="0.75" style={stop(lit ? 24 : 13)} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <path d={back.join('')} style={tone(8 + up)} />
      <path d={HILL} style={tone(5 + up)} />
      <path d={HOUSE} style={tone(2 + up * 0.5)} />
      {/* Boards, gutters and the porch only show in lamp light. */}
      {lit && (
        <g style={line(26, 1.5)}>
          <path d="M644 420H806M644 440H806M644 460H806M644 480H806M644 500H806M644 520H806M644 540H806M812 420H1026M812 460H1026M812 500H1026M812 540H1026" />
          <path d="M832 386H1028M806 400H1030M612 400H830" />
        </g>
      )}
      {WINDOWS.map(([x, y, w, h]) => (
        <g key={`${x}-${y}`}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} style={tone(lit ? 9 : 7)} />
          <path
            d={`M${x} ${y - h / 2}V${y + h / 2}M${x - w / 2} ${y}H${x + w / 2}`}
            style={line(lit ? 30 : 3, 2.5)}
          />
        </g>
      ))}
      <path d="M912 566V478H950V562Z" style={tone(lit ? 6 : 1)} />
      {/* Someone behind the upper left window, seen only when the lamp passes. */}
      {lit && (
        <path
          d="M686 456V438C686 430 683 428 683 420S687 408 692 408 701 412 701 420 698 430 698 438V456Z"
          style={tone(1)}
        />
      )}
      <path
        d="M930 566C920 640 780 690 760 760S820 860 800 900H980C1010 850 900 800 900 750S980 640 950 562Z"
        style={tone(9 + up * 1.4)}
      />
      {lit && (
        <g style={tone(8)}>
          {/* Footprints to the door. None come back. */}
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10
            const y = 880 - t * 290
            const x = 890 - Math.sin(t * 3.4 + 0.35) * 62 + t * 50 + (i % 2 ? 10 : -10) * (1 - t * 0.6)
            return <ellipse key={i} cx={x} cy={y} rx={7.5 - t * 4.5} ry={12 - t * 8} />
          })}
        </g>
      )}
      <path d={front.join('')} style={tone(lit ? 9 : 1)} />
      <g style={line(lit ? 34 : 2, 7)}>
        <path d="M0 800L330 786M0 840L330 826M1240 796L1600 816M1240 836L1600 858" strokeWidth="5" />
        <path d="M40 780V880M130 774V876M220 772V872M310 768V868M1260 778V872M1350 780V876M1440 784V880M1540 790V888" />
      </g>
    </>
  )
}

/**
 * A house on a hill with one lit window. The pointer carries a lamp that shows what the dark
 * hides. Without a pointer the lamp wanders by itself, and with less movement asked for it hangs still.
 */
export function HouseScene({ label, className }: SceneProps) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let goal: { x: number; y: number } | null = null
    const at = { x: 0.52, y: 0.7 }
    const began = performance.now()
    const step = (now: number) => {
      const t = (now - began) / 1000
      const to = goal ?? { x: 0.5 + 0.26 * Math.sin(t * 0.33), y: 0.62 + 0.16 * Math.sin(t * 0.47 + 1) }
      at.x += (to.x - at.x) * 0.06
      at.y += (to.y - at.y) * 0.06
      el.style.setProperty('--x', `${at.x * 100}%`)
      el.style.setProperty('--y', `${at.y * 100}%`)
      frame = requestAnimationFrame(step)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      goal = y >= 0 && y <= 1 ? { x, y } : null
    }
    const leave = () => {
      goal = null
    }
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (e?.isIntersecting) frame = requestAnimationFrame(step)
    })
    watch.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div
      ref={box}
      className={cn('dark relative size-full overflow-hidden bg-background', className)}
      style={{ '--x': '52%', '--y': '70%' } as CSSProperties}
    >
      {label && <span role="img" aria-label={label} className="absolute inset-0" />}
      <Frame className="absolute inset-0">
        <HouseLayer />
      </Frame>
      <Frame className="absolute inset-0 [mask-image:radial-gradient(circle_clamp(9rem,19vw,22rem)_at_var(--x)_var(--y),#000_15%,transparent)]">
        <HouseLayer lit />
      </Frame>
      <Frame className="absolute inset-0 bg-transparent">
        <LitWindow />
        <Mist />
      </Frame>
    </div>
  )
}

function LitWindow() {
  const id = useId()
  return (
    <g className="motion-safe:animate-[kl-flicker_7s_linear_infinite]">
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0" className="[stop-color:var(--brand)]" stopOpacity="0.5" />
          <stop offset="1" className="[stop-color:var(--brand)]" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="980" cy="340" r="150" fill={`url(#${id}g)`} />
      <rect x="963" y="317" width="34" height="46" className="fill-brand" />
      <path d="M980 317V363M963 340H997" style={line(4, 3)} />
      <path d="M963 566L1000 566 1090 720H900Z" className="fill-brand" opacity="0.07" />
    </g>
  )
}

function Mist() {
  const id = useId()
  return (
    <g>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop(40, 0)} />
          <stop offset="0.55" style={stop(40, 0.16)} />
          <stop offset="1" style={stop(40, 0)} />
        </linearGradient>
      </defs>
      <path
        d="M-200 600C100 540 300 660 620 610S1180 560 1800 640V760C1300 700 1000 760 640 740S100 720-200 760Z"
        fill={`url(#${id}m)`}
        className="motion-safe:animate-[kl-mist_26s_ease-in-out_infinite_alternate]"
      />
    </g>
  )
}

/** A corridor of doors, all shut but one. */
export function HallScene(props: SceneProps) {
  const id = useId()
  const frames = [0, 1, 2, 3, 4, 5].map((i) => {
    const k = 0.72 ** i
    return { x: 800 - 800 * k, y: 420 - 520 * k, w: 1600 * k, h: 1050 * k }
  })
  const last = frames[5] as (typeof frames)[number]
  return (
    <Frame {...props}>
      <defs>
        <radialGradient id={`${id}l`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="[stop-color:var(--brand)]" stopOpacity="0.42" />
          <stop offset="1" className="[stop-color:var(--brand)]" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" style={tone(3)} />
      {frames.map((f, i) => (
        <rect
          key={i}
          x={f.x}
          y={f.y}
          width={f.w}
          height={f.h}
          style={{ ...tone(3 + i * 1.6), stroke: 'var(--background)', strokeWidth: 5 - i * 0.6 }}
        />
      ))}
      <path d={`M0 950L${last.x} ${last.y + last.h}H${last.x + last.w}L1600 950Z`} style={tone(8)} />
      {[0, 1, 2, 3].map((i) => {
        const a = frames[i] as (typeof frames)[number]
        const b = frames[i + 1] as (typeof frames)[number]
        const mix = (p: number, q: number, t: number) => p + (q - p) * t
        const side = (m: 1 | -1) => {
          const xa = m === 1 ? mix(a.x, b.x, 0.25) : 1600 - mix(a.x, b.x, 0.25)
          const xb = m === 1 ? mix(a.x, b.x, 0.8) : 1600 - mix(a.x, b.x, 0.8)
          const top = (t: number) => mix(a.y + a.h * 0.3, b.y + b.h * 0.3, t)
          const foot = (t: number) => mix(a.y + a.h, b.y + b.h, t)
          return `M${xa} ${top(0.25)}L${xb} ${top(0.8)}V${foot(0.8)}L${xa} ${foot(0.25)}Z`
        }
        const open = i === 2
        return (
          <g key={i}>
            <path
              d={side(1)}
              style={{
                ...tone(1),
                stroke: 'color-mix(in oklab, var(--background), var(--foreground) 16%)',
                strokeWidth: 3,
              }}
            />
            <path
              d={side(-1)}
              className={open ? 'fill-brand' : undefined}
              style={
                open
                  ? undefined
                  : {
                      ...tone(1),
                      stroke: 'color-mix(in oklab, var(--background), var(--foreground) 16%)',
                      strokeWidth: 3,
                    }
              }
            />
          </g>
        )
      })}
      <ellipse cx="1040" cy="520" rx="420" ry="330" fill={`url(#${id}l)`} />
    </Frame>
  )
}

/** A stair that turns down out of the light. */
export function StairScene(props: SceneProps) {
  const id = useId()
  return (
    <Frame {...props}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0.75" y2="1">
          <stop offset="0" className="[stop-color:var(--brand)]" stopOpacity="0.55" />
          <stop offset="0.6" className="[stop-color:var(--brand)]" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" style={tone(2)} />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <path
            d={`M${120 + i * 118} ${150 + i * 74}H1600V900H${120 + i * 118}Z`}
            style={tone(Math.max(1, 26 - i * 2.4))}
          />
          <path
            d={`M${120 + i * 118} ${150 + i * 74}H${238 + i * 118}`}
            style={line(Math.max(4, 58 - i * 6), 4)}
          />
        </g>
      ))}
      <path d="M60 40L1500 940" style={line(30, 9)} />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M${150 + i * 118} ${96 + i * 74}V${156 + i * 74}`}
          style={line(Math.max(3, 24 - i * 2), 5)}
        />
      ))}
      <path d="M0 0H900L1600 900H0Z" fill={`url(#${id}s)`} />
    </Frame>
  )
}

/** Tracks and signals from above, as the person in the signal box sees them. */
export function TracksScene(props: SceneProps) {
  return (
    <Frame {...props}>
      <rect width="1600" height="900" style={tone(6)} />
      <g style={line(26, 16)} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-20 300H420L560 440H1620M-20 600H300L460 440M760 440L900 580H1620M1020 440L1160 300H1620M-20 750H1620" />
      </g>
      <path
        d="M-20 600H300L460 440H1020L1160 300H1330"
        className="fill-none stroke-brand"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        [420, 300, 0],
        [300, 600, 1],
        [760, 440, 1],
        [1020, 440, 1],
        [900, 580, 0],
        [1160, 300, 1],
      ].map(([x, y, on]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="22"
          className={on ? 'fill-background stroke-brand' : 'fill-background'}
          style={on ? { strokeWidth: 9 } : { ...line(40, 9), fill: 'var(--background)' }}
        />
      ))}
      <g className="fill-foreground">
        <rect x="1215" y="276" width="120" height="48" rx="10" />
        <rect x="620" y="726" width="190" height="48" rx="10" opacity="0.45" />
        <rect x="826" y="726" width="190" height="48" rx="10" opacity="0.45" />
      </g>
    </Frame>
  )
}

/** A small boat on a long swell, with its lamp in the water. */
export function BoatScene(props: SceneProps) {
  const id = useId()
  const swell = (y: number, high: number, shift: number) =>
    `M${-200 - shift} ${y}${Array.from({ length: 9 }, () => `q100 ${-high} 200 0t200 0`).join('')}V950H-400Z`
  return (
    <Frame {...props}>
      <defs>
        <radialGradient id={`${id}b`}>
          <stop offset="0" className="[stop-color:var(--brand)]" stopOpacity="0.55" />
          <stop offset="1" className="[stop-color:var(--brand)]" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop(2)} />
          <stop offset="0.58" style={stop(19)} />
        </linearGradient>
        <radialGradient id={`${id}h`}>
          <stop offset="0.2" style={stop(60, 0.34)} />
          <stop offset="1" style={stop(60, 0)} />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}n)`} />
      <circle cx="1230" cy="210" r="300" fill={`url(#${id}h)`} />
      <circle cx="1230" cy="210" r="62" style={tone(52)} />
      {/* The weather it has to be home before: long banks, one of them over the moon. */}
      <path
        d="M900 236C1010 214 1130 236 1240 226S1480 204 1660 230V262C1500 250 1400 268 1260 260S1020 268 900 236ZM-60 330C120 300 300 330 470 318S760 322 860 336C700 356 560 346 400 356S80 366-60 352Z"
        style={tone(12)}
      />
      <path
        d="M1040 150C1130 136 1220 150 1330 142S1540 128 1660 140V160C1540 156 1450 168 1330 164S1130 172 1040 150Z"
        style={tone(8)}
      />
      <path d={swell(500, 26, 0)} style={tone(14)} />
      <path d={swell(560, 34, 90)} style={tone(10)} />
      {/* Right of the middle, so a title on the left does not run into the bow. */}
      <g transform="translate(120)">
        <g className="[transform-box:fill-box] [transform-origin:50%_100%] motion-safe:animate-[kl-bob_4s_ease-in-out_infinite_alternate]">
          <path d="M590 560H850L812 632H636Z" style={tone(1)} />
          <path
            d="M700 560V400M700 416L800 540H700ZM692 430L630 540H692Z"
            style={{ ...tone(38), stroke: 'var(--background)', strokeWidth: 5 }}
          />
          <circle cx="846" cy="536" r="170" fill={`url(#${id}b)`} />
          <circle cx="846" cy="536" r="9" className="fill-brand" />
        </g>
      </g>
      <path d={swell(640, 40, 30)} style={tone(7)} />
      <path
        d="M920 690H1020M940 720H1004M890 756H1050M956 790H992"
        className="stroke-brand"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path d={swell(800, 46, 150)} style={tone(3)} />
    </Frame>
  )
}
