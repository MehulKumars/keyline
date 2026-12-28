'use client'

import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

const TONE = {
  health: 'bg-destructive',
  stamina: 'bg-foreground',
  supply: 'bg-brand',
}

export interface HudBarProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string
  value: number
  max?: number
  tone?: keyof typeof TONE
  /** Splits the bar, for things that come in whole pieces. */
  parts?: number
  /** Below this share of the full bar it asks for attention, 0 to 1. */
  low?: number
  icon?: ReactNode
  /** Shows the number at the end. */
  showValue?: boolean
}

/** One reading. What was just lost stays pale for a moment, so a hit can be seen and not only its result. */
export function HudBar({
  label,
  value,
  max = 100,
  tone = 'health',
  parts = 1,
  low = 0.25,
  icon,
  showValue,
  className,
  ...props
}: HudBarProps) {
  const share = Math.min(1, Math.max(0, value / max))
  const [trail, setTrail] = useState(share)
  useEffect(() => {
    if (share >= trail) {
      setTrail(share)
      return
    }
    const later = setTimeout(() => setTrail(share), 450)
    return () => clearTimeout(later)
  }, [share, trail])
  const alarm = share <= low

  return (
    // biome-ignore lint/a11y/useSemanticElements: <meter> cannot be drawn with a trail
    <div
      data-slot="hud-bar"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      data-low={alarm || undefined}
      className={cn('flex items-center gap-2.5 text-foreground', className)}
      {...props}
    >
      {icon && (
        <span aria-hidden className={cn('shrink-0 [&_svg]:size-5', alarm && 'motion-safe:animate-pulse')}>
          {icon}
        </span>
      )}
      <span
        aria-hidden
        className="relative h-3 min-w-0 flex-1 overflow-hidden bg-background/70 shadow-[0_0_0_1px_var(--border-strong)]"
      >
        <span
          className="absolute inset-0 origin-left bg-foreground/45 transition-transform duration-panel ease-out"
          style={{ transform: `scaleX(${trail})` }}
        />
        <span
          className={cn(
            'absolute inset-0 origin-left transition-transform duration-press ease-out',
            TONE[tone],
          )}
          style={{ transform: `scaleX(${share})` }}
        />
        {Array.from({ length: parts - 1 }, (_, i) => (
          <span
            key={i}
            className="absolute inset-y-0 w-0.5 bg-background"
            style={{ left: `${((i + 1) / parts) * 100}%` }}
          />
        ))}
      </span>
      {showValue && (
        <span aria-hidden className="w-9 shrink-0 text-right font-semibold tabular-nums">
          {Math.round(value)}
        </span>
      )}
    </div>
  )
}

export interface HudCountProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string
  /** How many are ready now. */
  value: number
  /** How many fit. Up to twelve are drawn one by one. */
  max?: number
  /** How many are left in the bag. */
  spare?: number
  icon?: ReactNode
}

/** Things you count: shots, matches, keys. */
export function HudCount({ label, value, max, spare, icon, className, ...props }: HudCountProps) {
  return (
    <div
      data-slot="hud-count"
      role="img"
      aria-label={`${label}: ${value}${spare === undefined ? '' : `, ${spare} spare`}`}
      className={cn('grid justify-items-end gap-1.5 text-foreground', className)}
      {...props}
    >
      <div className={cn('flex items-baseline gap-2', value === 0 && 'text-destructive-text')}>
        {icon && <span className="self-center [&_svg]:size-5">{icon}</span>}
        <span className="type-display text-4xl tabular-nums">{value}</span>
        {spare !== undefined && <span className="text-muted-foreground tabular-nums">{spare}</span>}
      </div>
      {max && max <= 12 && (
        <div className="flex gap-1">
          {Array.from({ length: max }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-3 w-1.5 transition-opacity duration-quick',
                i < value ? 'bg-foreground' : 'bg-foreground/20',
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** The corners of the screen. Put it over the game; it lets every click through. */
export function Hud({
  lower,
  lowerRight,
  upper,
  upperRight,
  className,
  children,
  ...props
}: ComponentProps<'div'> & {
  lower?: ReactNode
  lowerRight?: ReactNode
  upper?: ReactNode
  upperRight?: ReactNode
}) {
  return (
    <div
      data-slot="hud"
      className={cn(
        'pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-[auto_1fr_auto] gap-4 p-4 sm:p-6',
        className,
      )}
      {...props}
    >
      <div>{upper}</div>
      <div className="justify-self-end">{upperRight}</div>
      <div className="col-span-2 grid place-items-center">{children}</div>
      <div className="self-end">{lower}</div>
      <div className="self-end justify-self-end">{lowerRight}</div>
    </div>
  )
}
