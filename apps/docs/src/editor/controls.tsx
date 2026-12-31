import { Slider as Base } from '@base-ui/react/slider'
import { fitGamut, fromHex, type Oklch, toCss, toHex } from '@tokens/color'
import { type ThemeSpec, themes } from '@tokens/themes'
import { type ReactNode, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'
import { ThemeChip } from '../theme-menu'
import { LIMITS, PAIRINGS, starter } from './spec'

type Change = (next: Partial<ThemeSpec>, key: string) => void

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 border-t px-5 py-6 first:border-t-0">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Row({ name, value, children }: { name: string; value: string; children: ReactNode }) {
  return (
    <div>
      <p className="flex justify-between gap-3 text-sm">
        <span>{name}</span>
        <span className="text-muted-foreground tabular-nums">{value}</span>
      </p>
      {children}
    </div>
  )
}

/** A number of the theme, with its name, its value and a slider. */
function Dial({
  name,
  value,
  range,
  step,
  show = String,
  onChange,
}: {
  name: string
  value: number
  range: readonly [number, number]
  step: number
  show?: (v: number) => string
  onChange: (v: number) => void
}) {
  return (
    <Row name={name} value={show(value)}>
      <Slider
        value={value}
        min={range[0]}
        max={range[1]}
        step={step}
        onValueChange={(v) => onChange(Number((v as number).toFixed(4)))}
        thumbLabels={[name]}
        formatValue={show}
      />
    </Row>
  )
}

/** A slider whose track shows the colours it leads to. */
function ColourDial({
  name,
  value,
  range,
  step,
  show,
  at,
  onChange,
}: {
  name: string
  value: number
  range: readonly [number, number]
  step: number
  show: string
  /** The colour at a place on the track. */
  at: (v: number) => Oklch
  onChange: (v: number) => void
}) {
  const stops = Array.from({ length: 13 }, (_, i) => toCss(at(range[0] + ((range[1] - range[0]) * i) / 12)))
  return (
    <Row name={name} value={show}>
      <Base.Root
        value={value}
        min={range[0]}
        max={range[1]}
        step={step}
        thumbAlignment="edge"
        onValueChange={(v) => onChange(v as number)}
      >
        <Base.Control className="flex h-control-md w-full touch-none select-none items-center">
          <Base.Track
            className="h-3 w-full rounded-full shadow-[inset_0_0_0_1px_var(--border)]"
            style={{ background: `linear-gradient(to right, ${stops.join(', ')})` }}
          >
            <Base.Thumb
              getAriaLabel={() => name}
              getAriaValueText={() => show}
              style={{ background: toCss(at(value)) }}
              className="hit-area-small size-5 cursor-grab rounded-full border-2 border-background shadow-[0_0_0_1px_var(--input)] active:cursor-grabbing has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2"
            />
          </Base.Track>
        </Base.Control>
      </Base.Root>
    </Row>
  )
}

function Choice<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (v: T) => void
}) {
  return (
    <div className="grid gap-2">
      <p className="text-sm">{name}</p>
      <ToggleGroup
        aria-label={name}
        value={[value]}
        onValueChange={([v]) => v && onChange(v as T)}
        className="flex w-full"
      >
        {options.map(([id, title]) => (
          <ToggleGroupItem key={id} value={id}>
            {title}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

function Brand({ brand, shown, onChange }: { brand: Oklch; shown: string; onChange: (v: Oklch) => void }) {
  const hex = toHex(brand)
  const [text, setText] = useState(hex)
  useEffect(() => setText(hex), [hex])
  const type = (v: string) => {
    setText(v)
    if (!/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim())) return
    const next = fromHex(v.trim())
    onChange({ l: Math.min(0.95, Math.max(0.2, next.l)), c: Math.min(0.3, next.c), h: next.h })
  }
  return (
    <>
      <div className="flex items-end gap-3">
        <span
          aria-hidden="true"
          className="size-control-md shrink-0 rounded-md image-edge"
          style={{ background: hex }}
        />
        <Field className="flex-1">
          <FieldLabel>Paste a hex value</FieldLabel>
          <Input
            value={text}
            onChange={(e) => type(e.target.value)}
            onBlur={() => setText(hex)}
            spellCheck={false}
            autoComplete="off"
            className="font-mono"
          />
        </Field>
      </div>
      <ColourDial
        name="Hue"
        value={brand.h}
        range={[0, 360]}
        step={1}
        show={`${Math.round(brand.h)}°`}
        at={(h) => fitGamut({ l: 0.68, c: 0.16, h })}
        onChange={(h) => onChange({ ...brand, h })}
      />
      <ColourDial
        name="Strength"
        value={brand.c}
        range={[0, 0.3]}
        step={0.005}
        show={brand.c.toFixed(3)}
        at={(c) => fitGamut({ ...brand, c })}
        onChange={(c) => onChange({ ...brand, c })}
      />
      <ColourDial
        name="Lightness"
        value={brand.l}
        range={[0.2, 0.95]}
        step={0.01}
        show={`${Math.round(brand.l * 100)}%`}
        at={(l) => fitGamut({ ...brand, l })}
        onChange={(l) => onChange({ ...brand, l })}
      />
      {shown !== hex && (
        <p className="text-muted-foreground text-sm">
          Used as <span className="font-mono text-foreground">{shown}</span> in light mode, so the words on it
          can be read.
        </p>
      )}
    </>
  )
}

export function Controls({
  spec,
  brandShown,
  change,
  className,
}: {
  spec: ThemeSpec
  /** The brand fill the engine settled on, as hex. */
  brandShown: string
  change: Change
  className?: string
}) {
  const type = (next: Partial<ThemeSpec['type']>, key: string) =>
    change({ type: { ...spec.type, ...next } }, key)
  const pairing = PAIRINGS.find((p) => p.type.display === spec.type.display)?.id ?? 'pista'
  return (
    <div className={cn('min-w-0', className)}>
      <Group title="Start from">
        <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
          {themes.map((t) => (
            <li key={t.id}>
              <Button
                variant="ghost"
                onClick={() => change({ ...starter(t), id: spec.id, title: spec.title }, 'start')}
                className="grid h-auto w-full justify-stretch gap-1.5 rounded-sm p-0 text-left font-normal text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                <ThemeChip theme={t.id} className="h-7 w-full" />
                {t.title}
              </Button>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Brand colour">
        <Brand brand={spec.brand} shown={brandShown} onChange={(brand) => change({ brand }, 'brand')} />
        <Choice
          name="Main buttons"
          value={spec.primary}
          options={[
            ['ink', 'Ink'],
            ['brand', 'Brand'],
          ]}
          onChange={(primary) => change({ primary }, 'primary')}
        />
      </Group>

      <Group title="Grey">
        <ColourDial
          name="Leans towards"
          value={spec.neutral.hue}
          range={[0, 360]}
          step={1}
          show={`${Math.round(spec.neutral.hue)}°`}
          at={(h) => fitGamut({ l: 0.75, c: 0.05, h })}
          onChange={(hue) => change({ neutral: { ...spec.neutral, hue } }, 'grey')}
        />
        <ColourDial
          name="How much"
          value={spec.neutral.chroma}
          range={[0, 0.03]}
          step={0.001}
          show={spec.neutral.chroma.toFixed(3)}
          at={(c) => fitGamut({ l: 0.75, c: c * 2, h: spec.neutral.hue })}
          onChange={(chroma) => change({ neutral: { ...spec.neutral, chroma } }, 'grey')}
        />
      </Group>

      <Group title="Shape">
        <Choice
          name="Panels are held by"
          value={spec.edge}
          options={[
            ['line', 'Line'],
            ['lift', 'Shadow'],
            ['fill', 'Tone'],
          ]}
          onChange={(edge) => change({ edge }, 'edge')}
        />
        <Dial
          name="Corners"
          value={spec.radius}
          range={LIMITS.radius}
          step={1}
          show={(v) => `${v} px`}
          onChange={(radius) => change({ radius }, 'radius')}
        />
        <Dial
          name="Control height"
          value={spec.control}
          range={LIMITS.control}
          step={1}
          show={(v) => `${v} px`}
          onChange={(control) => change({ control }, 'control')}
        />
        <Dial
          name="Spacing"
          value={spec.unit}
          range={LIMITS.unit}
          step={0.05}
          show={(v) => `${v} px`}
          onChange={(unit) => change({ unit }, 'unit')}
        />
      </Group>

      <Group title="Type">
        <Field>
          <FieldLabel>Typefaces</FieldLabel>
          <Select
            items={PAIRINGS.map((p) => ({ value: p.id, label: p.title }))}
            value={pairing}
            onValueChange={(id) => {
              const next = PAIRINGS.find((p) => p.id === id)?.type
              if (next) type({ ...next, base: spec.type.base, ratio: spec.type.ratio }, 'fonts')
            }}
          >
            <SelectTrigger />
            <SelectContent>
              {PAIRINGS.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  <span data-theme={p.id} className="font-display">
                    {p.title}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>Weight and tracking of headlines come with the pair.</FieldDescription>
        </Field>
        <Dial
          name="Body size"
          value={spec.type.base}
          range={LIMITS.base}
          step={0.5}
          show={(v) => `${v} px`}
          onChange={(base) => type({ base }, 'base')}
        />
        <Dial
          name="How fast headlines grow"
          value={spec.type.ratio}
          range={LIMITS.ratio}
          step={0.01}
          show={(v) => v.toFixed(2)}
          onChange={(ratio) => type({ ratio }, 'ratio')}
        />
      </Group>

      <Group title="Movement">
        <Dial
          name="Pace"
          value={spec.pace}
          range={LIMITS.pace}
          step={0.05}
          show={(v) =>
            v === 1
              ? 'Normal'
              : v < 1
                ? `${Math.round((1 - v) * 100)}% quicker`
                : `${Math.round((v - 1) * 100)}% slower`
          }
          onChange={(pace) => change({ pace }, 'pace')}
        />
        <Dial
          name="Bounce"
          value={spec.bounce}
          range={LIMITS.bounce}
          step={0.02}
          show={(v) => (v === 0 ? 'None' : v.toFixed(2))}
          onChange={(bounce) => change({ bounce }, 'bounce')}
        />
      </Group>
    </div>
  )
}
