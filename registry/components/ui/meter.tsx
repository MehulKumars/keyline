'use client'

import { Meter as MeterPrimitive } from '@base-ui/react/meter'
import { WarningCircleIcon, WarningIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

export interface MeterProps extends Omit<MeterPrimitive.Root.Props, 'className' | 'children' | 'format'> {
  className?: string
  /** What is measured: Storage, Seats, API calls. */
  label: string
  /** Writes the amount, such as "38 GB of 50 GB". Defaults to "value of max". */
  format?: (value: number, max: number) => string
  /** Share of the range, 0 to 1, where it starts to need attention. */
  warnAt?: number
  /** Share of the range, 0 to 1, where it is nearly or fully used. */
  dangerAt?: number
  warnText?: string
  dangerText?: string
}

const plain = /* @__PURE__ */ new Intl.NumberFormat('en')

/** How much of a fixed amount is in use. It turns amber, then red, and says so in words. */
export function Meter({
  className,
  label,
  value,
  min = 0,
  max = 100,
  format = (v, m) => `${plain.format(v)} of ${plain.format(m)}`,
  warnAt = 0.75,
  dangerAt = 0.9,
  warnText = 'Running low',
  dangerText = 'Almost full',
  ...props
}: MeterProps) {
  const share = Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
  const tone = share >= dangerAt ? 'danger' : share >= warnAt ? 'warn' : 'ok'
  const text = format(value, max)
  const note = tone === 'danger' ? dangerText : tone === 'warn' ? warnText : null
  return (
    <MeterPrimitive.Root
      data-slot="meter"
      data-tone={tone}
      value={value}
      min={min}
      max={max}
      getAriaValueText={() => (note ? `${text}. ${note}` : text)}
      className={cn('grid w-full gap-2 text-sm', className)}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <MeterPrimitive.Label className="font-medium">{label}</MeterPrimitive.Label>
        <span aria-hidden className="text-muted-foreground">
          {text}
        </span>
      </div>
      <MeterPrimitive.Track
        data-slot="meter-track"
        className="rtl:-scale-x-100 relative h-2 overflow-hidden rounded-full bg-secondary-hover"
      >
        <span
          className={cn(
            'absolute inset-0 rounded-full transition-transform duration-panel ease-out',
            tone === 'ok' && 'bg-active',
            tone === 'warn' && 'bg-warning',
            tone === 'danger' && 'bg-destructive',
          )}
          style={{ transform: `translateX(${(share - 1) * 100}%)` }}
        />
      </MeterPrimitive.Track>
      {note && (
        <p
          className={cn(
            'flex items-center gap-1.5 text-xs',
            tone === 'warn' ? 'text-warning-text' : 'text-destructive-text',
          )}
        >
          {tone === 'warn' ? <WarningIcon weight="bold" /> : <WarningCircleIcon weight="bold" />}
          {note}
        </p>
      )}
    </MeterPrimitive.Root>
  )
}
