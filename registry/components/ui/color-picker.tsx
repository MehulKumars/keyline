'use client'

import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/** Hue 0 to 360, the rest 0 to 1. */
export interface Hsva {
  h: number
  s: number
  v: number
  a: number
}

/** Reads three, four, six or eight hex digits, with or without the "#". Null when it is not a colour. */
export function readHex(text: string): Hsva | null {
  let hex = text.trim().replace(/^#/, '')
  if (!/^[\da-f]+$/i.test(hex)) return null
  if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('')
  if (hex.length !== 6 && hex.length !== 8) return null
  const part = (i: number) => Number.parseInt(hex.slice(i, i + 2), 16) / 255
  const [r, g, b] = [part(0), part(2), part(4)]
  const v = Math.max(r, g, b)
  const range = v - Math.min(r, g, b)
  const turn = !range ? 0 : v === r ? (g - b) / range : v === g ? 2 + (b - r) / range : 4 + (r - g) / range
  return { h: (turn * 60 + 360) % 360, s: v ? range / v : 0, v, a: hex.length === 8 ? part(6) : 1 }
}

/** Six digits after a "#", and two more when it is see-through. */
export function writeHex({ h, s, v, a }: Hsva) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  const parts = [channel(5), channel(3), channel(1), ...(a < 1 ? [a] : [])]
  return `#${parts
    .map((p) =>
      Math.round(p * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

const percent = (n: number) => `${Math.round(n * 100)}%`
const clamp = (n: number) => Math.min(1, Math.max(0, n))

/* design-ok: a colour picker has to paint the colours themselves, no token can stand for them */
const paint = {
  hue: 'linear-gradient(to right, red, yellow, lime, cyan, blue, magenta, red)',
  area: (h: number) =>
    `linear-gradient(to top, black, transparent), linear-gradient(to right, white, hsl(${h} 100% 50%))`,
  alpha: (hex: string) =>
    `linear-gradient(to right, transparent, ${hex}), repeating-conic-gradient(var(--border-strong) 0 25%, var(--background) 0 50%) 0 0 / 8px 8px`,
}

/** Two rings, so it shows on every colour. */
const knob = 'rounded-full border-2 border-background shadow-[0_0_0_1px_var(--foreground)]'

function Strip({
  label,
  value,
  max,
  text,
  background,
  onChange,
}: {
  label: string
  value: number
  max: number
  text: string
  background: string
  onChange: (value: number) => void
}) {
  return (
    <SliderPrimitive.Root
      min={0}
      max={max}
      largeStep={max / 10}
      value={value}
      onValueChange={(next) => onChange(next)}
      thumbAlignment="edge"
    >
      <SliderPrimitive.Control className="flex h-5 w-full touch-none select-none items-center pointer-coarse:h-11">
        <SliderPrimitive.Track className="image-edge h-3 w-full rounded-full" style={{ background }}>
          <SliderPrimitive.Thumb
            getAriaLabel={() => label}
            getAriaValueText={() => text}
            className={cn(
              knob,
              'size-4 cursor-grab bg-transparent has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-3',
            )}
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export interface ColorPickerProps {
  /** A hex colour with its "#". */
  value?: string
  defaultValue?: string
  onValueChange?: (hex: string) => void
  /** Adds a slider for how see-through it is, and two more digits. */
  alpha?: boolean
  /** Colours to pick with one click: the ones of the brand, or used before. */
  saved?: { name: string; hex: string }[]
  label?: string
  className?: string
}

/** Pick any colour by eye or type its code. Put it in a Popover when it belongs to one field. */
export function ColorPicker({
  value,
  defaultValue = '#1a7f5a', // design-ok: allow-raw, a starting value, not a style
  onValueChange,
  alpha = false,
  saved = [],
  label = 'Colour',
  className,
}: ColorPickerProps) {
  const [color, setColor] = useState<Hsva>(() => readHex(value ?? defaultValue) ?? { h: 0, s: 0, v: 0, a: 1 })
  const [text, setText] = useState<string | null>(null)
  const area = useRef<HTMLDivElement>(null)
  const hex = writeHex(color)
  const solid = writeHex({ ...color, a: 1 })
  const wrong = text !== null && !readHex(text)

  // Grey has no hue and black has no saturation, so the picker keeps its own numbers while they match.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the value comes from outside
  useEffect(() => {
    const next = value === undefined ? null : readHex(value)
    if (next && writeHex(next) !== hex) setColor(next)
  }, [value])

  const change = (part: Partial<Hsva>) => {
    const next = { ...color, ...part }
    setColor(next)
    setText(null)
    if (writeHex(next) !== hex) onValueChange?.(writeHex(next))
  }
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    change({
      s: clamp((event.clientX - box.left) / box.width),
      v: 1 - clamp((event.clientY - box.top) / box.height),
    })
  }
  const keys = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 0.1 : 0.01
    const moves: Record<string, Partial<Hsva>> = {
      ArrowLeft: { s: clamp(color.s - step) },
      ArrowRight: { s: clamp(color.s + step) },
      ArrowUp: { v: clamp(color.v + step) },
      ArrowDown: { v: clamp(color.v - step) },
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    change(move)
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would need a visible legend
    <div
      role="group"
      aria-label={label}
      data-slot="color-picker"
      className={cn('grid w-64 max-w-full gap-3', className)}
    >
      <div
        ref={area}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(color.s * 100)}
        aria-valuetext={`Saturation ${percent(color.s)}, brightness ${percent(color.v)}`}
        onKeyDown={keys}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture?.(event.pointerId)
          point(event)
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture?.(event.pointerId) && point(event)}
        style={{ background: paint.area(color.h) }}
        className="relative h-40 w-full cursor-crosshair touch-none rounded-lg"
      >
        <span
          aria-hidden
          style={{ left: percent(color.s), top: percent(1 - color.v), background: solid }}
          className={cn(knob, 'pointer-events-none absolute size-4.5 -translate-x-1/2 -translate-y-1/2')}
        />
      </div>
      <div className="grid gap-1">
        <Strip
          label="Hue"
          value={Math.round(color.h)}
          max={360}
          text={`${Math.round(color.h)} degrees`}
          background={paint.hue}
          onChange={(h) => change({ h })}
        />
        {alpha && (
          <Strip
            label="Opacity"
            value={Math.round(color.a * 100)}
            max={100}
            text={percent(color.a)}
            background={paint.alpha(solid)}
            onChange={(a) => change({ a: a / 100 })}
          />
        )}
      </div>
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="image-edge size-control-md shrink-0 rounded-md"
          style={{ background: paint.alpha(hex).replace('transparent', hex) }}
        />
        <Input
          aria-label="Colour code"
          aria-invalid={wrong || undefined}
          spellCheck={false}
          autoComplete="off"
          value={text ?? hex}
          onChange={(event) => {
            const typed = event.target.value
            const next = readHex(typed)
            // Three digits are a colour too, but the person may be on the way to six.
            if (next && typed.replace('#', '').length >= 6) change(alpha ? next : { ...next, a: 1 })
            setText(typed)
          }}
          onKeyDown={(event) => {
            const next = event.key === 'Enter' && text !== null ? readHex(text) : null
            if (!next) return
            event.preventDefault()
            change(alpha ? next : { ...next, a: 1 })
          }}
          onBlur={() => {
            const next = text === null ? null : readHex(text)
            if (next) change(alpha ? next : { ...next, a: 1 })
            setText(null)
          }}
          className="font-mono"
        />
      </div>
      {wrong && (
        <p className="text-destructive-text text-xs">Six digits or letters from A to F, such as {hex}.</p>
      )}
      {saved.length > 0 && (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset would need a visible legend
        <div role="group" aria-label="Saved colours" className="flex flex-wrap gap-1.5">
          {saved.map((swatch) => (
            // design-ok: the button is the colour itself
            <button
              key={swatch.hex}
              type="button"
              title={swatch.name}
              aria-label={swatch.name}
              aria-pressed={swatch.hex.toLowerCase() === hex}
              onClick={() => {
                const next = readHex(swatch.hex)
                if (next) change(next)
              }}
              style={{ background: swatch.hex } as CSSProperties}
              className="pressable image-edge hit-area size-7 rounded-sm aria-pressed:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--active)]"
            />
          ))}
        </div>
      )}
    </div>
  )
}
