'use client'

import { type ComponentProps, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

const DAY = 86_400

export interface FlipDigitsProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The real moment, with its time zone: "2027-03-06T10:00:00+01:00". */
  to: Date | string
  /** Shown instead of the digits once the moment has come, also for people who arrive later. */
  children: ReactNode
  onZero?: () => void
}

/**
 * Counts down to a date on split flaps. With more than a day to go it leaves the seconds out, because they
 * only make people nervous. It reads the clock each time, so a sleeping laptop wakes up with the right
 * number, and at zero it says so and never starts again.
 */
export function FlipDigits({ to, children, onZero, className, ...props }: FlipDigitsProps) {
  const end = +new Date(to)
  const [left, setLeft] = useState<number | null>(null)
  const zero = useRef(onZero)
  useEffect(() => {
    zero.current = onZero
  })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let counted = false
    const tick = () => {
      const rest = end - Date.now()
      setLeft(Math.max(0, Math.ceil(rest / 1000)))
      if (rest > 0) {
        counted = true
        // A little after the full second, so that it is never read just before it turns.
        timer = setTimeout(tick, (rest % 1000) + 5)
      } else if (counted) zero.current?.()
    }
    tick()
    return () => clearTimeout(timer)
  }, [end])

  const total = left ?? 0
  const days = Math.floor(total / DAY)
  const hours = Math.floor((total % DAY) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const parts: [number, string][] = days
    ? [
        [days, days === 1 ? 'day' : 'days'],
        [hours, hours === 1 ? 'hour' : 'hours'],
        [minutes, minutes === 1 ? 'minute' : 'minutes'],
      ]
    : [
        [hours, hours === 1 ? 'hour' : 'hours'],
        [minutes, minutes === 1 ? 'minute' : 'minutes'],
        [total % 60, total % 60 === 1 ? 'second' : 'seconds'],
      ]

  // How wide the flaps are, in their own size. Where there is less room than that, they get smaller together.
  const digits = parts.reduce((sum, [n]) => sum + String(n).padStart(2, '0').length, 0)
  const wide = digits * 0.86 + (digits - parts.length) * 0.06 + (parts.length - 1) * 0.4

  return (
    <div data-slot="flip-digits" className={cn('@container w-full text-5xl', className)} {...props}>
      <div role="status">{left === 0 && children}</div>
      {left !== 0 && (
        <div
          role="timer"
          aria-label={left === null ? undefined : parts.map(([n, unit]) => `${n} ${unit}`).join(', ')}
          className="flex gap-x-[0.4em]"
          style={{ fontSize: `min(1em, ${(98 / wide).toFixed(2)}cqi)` }}
        >
          {parts.map(([n, unit], i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: three fixed places
            <div key={i} aria-hidden="true" className="grid gap-2">
              <span className="flex gap-[0.06em]">
                {[...String(n).padStart(2, '0')].map((digit, place, all) => (
                  <Flap key={all.length - place} value={left === null ? '' : digit} />
                ))}
              </span>
              <span className="text-muted-foreground text-sm">{unit}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const HALF = 'absolute inset-x-0 h-1/2 overflow-clip bg-foreground text-background'
const TOP = 'top-0 rounded-t-[0.12em] origin-bottom'
const BOTTOM = 'bottom-0 rounded-b-[0.12em] origin-top'

/**
 * One digit from four halves. The new number waits behind, the upper flap falls with the old one on it and
 * the lower flap lands with the new one.
 */
function Flap({ value }: { value: string }) {
  const [old, setOld] = useState(value)
  const upper = useRef<HTMLSpanElement>(null)
  const lower = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (value === old) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || old === '' || !upper.current || !lower.current) return setOld(value)
    const falls = upper.current.animate(
      { transform: ['rotateX(0deg)', 'rotateX(-90deg)'] },
      { duration: 150, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' },
    )
    const lands = lower.current.animate(
      { transform: ['rotateX(90deg)', 'rotateX(0deg)'] },
      { delay: 150, duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' },
    )
    lands.onfinish = () => setOld(value)
    return () => {
      falls.cancel()
      lands.cancel()
    }
  }, [value, old])

  return (
    <span className="relative block h-[1.4em] w-[0.86em] font-semibold tabular-nums leading-none perspective-midrange">
      <span className={cn(HALF, TOP)}>
        <Glyph top>{value}</Glyph>
      </span>
      <span className={cn(HALF, BOTTOM)}>
        <Glyph>{old}</Glyph>
      </span>
      <span ref={upper} className={cn(HALF, TOP)}>
        <Glyph top>{old}</Glyph>
      </span>
      <span ref={lower} className={cn(HALF, BOTTOM)} style={{ transform: 'rotateX(90deg)' }}>
        <Glyph>{value}</Glyph>
      </span>
      <span className="absolute inset-x-0 top-1/2 h-[0.04em] -translate-y-1/2 bg-background" />
    </span>
  )
}

function Glyph({ top, children }: { top?: boolean; children: ReactNode }) {
  return (
    <span className={cn('absolute inset-x-0 grid h-[200%] place-items-center', top ? 'top-0' : 'bottom-0')}>
      {children}
    </span>
  )
}
