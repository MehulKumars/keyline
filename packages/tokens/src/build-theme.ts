import { contrast, fitGamut, mix, type Oklch, solveLightness, toCss } from './color.ts'
import type { ThemeSpec } from './themes.ts'

export type Mode = 'light' | 'dark'
export type Ramp = Record<number, Oklch>

const WHITE: Oklch = { l: 1, c: 0, h: 0 }

/** Status hues are the same in every theme, so red always means the same thing. */
const STATUS: Record<'success' | 'warning' | 'destructive' | 'info', Oklch> = {
  success: { l: 0.55, c: 0.13, h: 150 },
  warning: { l: 0.79, c: 0.155, h: 75 },
  destructive: { l: 0.55, c: 0.2, h: 27 },
  info: { l: 0.55, c: 0.13, h: 240 },
}

/**
 * Lightness of the darkest thing a control can lie on in light mode: the page itself, the tinted
 * page under lifted panels, or a panel that is held by its tone. Fills start a visible step below it.
 */
const GROUND: Record<ThemeSpec['edge'], number> = { line: 1, lift: 0.978, fill: 0.968 }

/**
 * Twelve steps, each with one job:
 * 1 page, 2 sunken page, 3 to 5 fills at rest, hover and press, 6 hairline, 7 strong line,
 * 8 control outline (3:1), 9 solid, 10 solid hover, 11 quiet text (5:1), 12 main text.
 */
export function neutralRamp(spec: ThemeSpec, mode: Mode): Ramp {
  const { hue: h, chroma } = spec.neutral
  const at = (l: number, k = 1): Oklch => ({ l, c: chroma * k, h })
  if (mode === 'light') {
    const page = at(1, 0)
    const l = Math.min(0.962, GROUND[spec.edge] - 0.026)
    const fill = at(l, 0.7)
    const hover = at(l - 0.022, 0.9)
    return {
      1: page,
      2: at(0.978, 0.5),
      3: fill,
      4: hover,
      5: at(l - 0.047, 1),
      6: at(l - 0.057, 1),
      7: at(l - 0.122, 1.2),
      8: solveLightness(at(0.6, 1.5), fill, 3.05, 'darker'),
      9: at(0.52, 1.8),
      10: at(0.45, 1.8),
      11: solveLightness(at(0.5, 2), hover, 4.9, 'darker'),
      12: at(0.2, 1.8),
    }
  }
  const depth = spec.leads === 'dark' ? 0.155 : 0.175
  const fill = at(depth + 0.075, 1.6)
  return {
    1: at(depth, 1.4),
    2: at(depth - 0.03, 1.4),
    3: fill,
    4: at(depth + 0.105, 1.7),
    5: at(depth + 0.14, 1.8),
    6: at(depth + 0.125, 1.7),
    7: at(depth + 0.21, 1.9),
    8: solveLightness(at(0.5, 2), fill, 3.05, 'lighter'),
    9: at(0.62, 2),
    10: at(0.7, 2),
    11: solveLightness(at(0.7, 1.8), at(depth + 0.14, 1.8), 4.9, 'lighter'),
    12: at(0.96, 0.6),
  }
}

export interface Role {
  solid: Oklch
  solidHover: Oklch
  onSolid: Oklch
  /** Readable as text on the page, on panels and on its own soft fill. */
  text: Oklch
  soft: Oklch
  softHover: Oklch
  line: Oklch
}

/** Turns one seed colour into a full role. The seed bends until its label is readable. */
export function role(seed: Oklch, neutral: Ramp, mode: Mode): Role {
  const page = neutral[1] as Oklch
  const fill = neutral[3] as Oklch
  const ink: Oklch = { l: 0.18, c: Math.min(seed.c, 0.03), h: seed.h }
  const paper: Oklch = { l: 0.995, c: 0, h: 0 }

  let solid = { ...seed }
  if (mode === 'dark' && solid.l < 0.62) solid = { ...solid, l: solid.l + 0.06 }
  solid = fitGamut(solid)
  // Bright colours take a dark label, everything else a white one, and the fill bends to suit.
  const preferInk = seed.l > 0.68
  const onSolid = preferInk ? ink : paper
  if (contrast(solid, onSolid) < 4.6) {
    solid = solveLightness(solid, onSolid, 4.6, preferInk ? 'lighter' : 'darker')
  }
  // Hover always moves away from the label, so contrast can only improve.
  const solidHover = fitGamut({
    ...solid,
    l: Math.min(1, Math.max(0, solid.l + (preferInk ? 0.035 : -0.045))),
  })

  const soft =
    mode === 'light'
      ? fitGamut({ l: fill.l - 0.007, c: Math.min(seed.c * 0.22, 0.04), h: seed.h })
      : fitGamut({ l: page.l + 0.1, c: Math.min(seed.c * 0.35, 0.05), h: seed.h })
  const softHover = fitGamut({ ...soft, l: soft.l + (mode === 'light' ? -0.03 : 0.035) })
  const line = fitGamut(mix(soft, solid, mode === 'light' ? 0.3 : 0.4))

  const way = mode === 'light' ? 'darker' : 'lighter'
  const worst = [fill, softHover].sort((a, b) => (mode === 'light' ? a.l - b.l : b.l - a.l))[0] as Oklch
  const text = solveLightness({ ...seed, c: seed.c * 0.92 }, worst, 4.8, way)
  return { solid, solidHover, onSolid, text: fitGamut(text), soft, softHover, line }
}

/**
 * Five series colours. The first is the brand hue. The others sit at fixed turns from it, with
 * lightness varied so neighbours stay apart for colour blind readers, and every one reaches 3:1
 * on panels. The numbers were searched for across all themes; tests/charts.test.ts holds them.
 * A theme can bring its own as `series`.
 */
const SERIES = {
  turn: [0, 253.5, 79.3, 207.3, 64.3],
  light: [0.562, 0.534, 0.622, 0.461, 0.501],
  dark: [0.657, 0.67, 0.561, 0.585, 0.683],
}

function chartColors(spec: ThemeSpec, mode: Mode): Oklch[] {
  const base = spec.brand.c < 0.09 || spec.brand.l > 0.8 ? { c: 0.12, h: spec.brand.h } : spec.brand
  const series = spec.series ?? SERIES
  return series.turn.map((turn, i) => {
    const c = i === 0 ? Math.min(Math.max(base.c, 0.12), 0.17) : 0.162
    const h = (base.h + turn) % 360
    let l = series[mode][i] as number
    let color = fitGamut({ l, c, h })
    // Some hues cannot be colourful when dark. Lift them until they stop reading as grey.
    for (let step = 0; step < 20 && color.c < 0.104; step++) {
      l += 0.01
      color = fitGamut({ l, c, h })
    }
    return color
  })
}

const px = (v: number) => `${Number((v / 16).toFixed(4))}rem`

export type Tokens = Record<string, string>

export function colorTokens(spec: ThemeSpec, mode: Mode): Tokens {
  const n = neutralRamp(spec, mode)
  const step = (i: number) => n[i] as Oklch
  const dark = mode === 'dark'
  const brand = role(spec.brand, n, mode)
  const lift = spec.edge === 'lift'
  const page = lift && !dark ? step(2) : step(1)
  const panel = dark ? { ...step(1), l: step(1).l + 0.03 } : step(1)
  const float = dark ? { ...step(1), l: step(1).l + 0.055 } : step(1)
  const sunken = lift && !dark ? { ...step(2), l: step(2).l - 0.016 } : step(2)
  const held = spec.edge === 'fill' && !dark ? { ...step(3), l: GROUND.fill } : panel
  const seen = [step(1), held].every((under) => contrast(brand.solid, under) >= 3)

  const primary =
    spec.primary === 'ink'
      ? {
          solid: step(12),
          hover: dark ? { ...step(12), l: 0.88 } : { ...step(12), l: 0.31 },
          on: dark ? step(1) : WHITE,
        }
      : { solid: brand.solid, hover: brand.solidHover, on: brand.onSolid }

  const tokens: Tokens = {
    background: toCss(page),
    foreground: toCss(step(12)),
    sunken: toCss(sunken),
    card: toCss(panel),
    'card-foreground': toCss(step(12)),
    popover: toCss(float),
    'popover-foreground': toCss(step(12)),
    primary: toCss(primary.solid),
    'primary-hover': toCss(primary.hover),
    'primary-foreground': toCss(primary.on),
    secondary: toCss(step(3)),
    'secondary-hover': toCss(step(4)),
    'secondary-foreground': toCss(step(12)),
    muted: toCss(step(3)),
    'muted-foreground': toCss(step(11)),
    accent: toCss(step(4)),
    'accent-foreground': toCss(step(12)),
    border: toCss(step(6)),
    'border-strong': toCss(step(7)),
    input: toCss(step(8)),
    ring: toCss(spec.brand.l > 0.75 && !dark ? step(12) : brand.text),
    selection: toCss(dark ? brand.softHover : brand.soft),
    overlay: dark ? 'oklch(0 0 0 / 60%)' : toCss({ ...step(12), l: 0.2 }, 0.4),
    brand: toCss(brand.solid),
    'brand-hover': toCss(brand.solidHover),
    'brand-foreground': toCss(brand.onSolid),
    'brand-text': toCss(brand.text),
    'brand-soft': toCss(brand.soft),
    'brand-soft-hover': toCss(brand.softHover),
    'brand-line': toCss(brand.line),
    // The fill of anything that is switched on. Pale brands would vanish on the page, so ink steps in.
    active: toCss(seen ? brand.solid : step(12)),
    'active-foreground': toCss(seen ? brand.onSolid : step(1)),
  }

  for (const [name, seed] of Object.entries(STATUS)) {
    const r = role(seed, n, mode)
    tokens[name] = toCss(r.solid)
    tokens[`${name}-hover`] = toCss(r.solidHover)
    tokens[`${name}-foreground`] = toCss(r.onSolid)
    tokens[`${name}-text`] = toCss(r.text)
    tokens[`${name}-soft`] = toCss(r.soft)
    tokens[`${name}-line`] = toCss(r.line)
  }

  chartColors(spec, mode).forEach((c, i) => {
    tokens[`chart-${i + 1}`] = toCss(c)
  })

  Object.assign(tokens, {
    sidebar: tokens.sunken,
    'sidebar-foreground': tokens.foreground,
    'sidebar-primary': tokens.primary,
    'sidebar-primary-foreground': tokens['primary-foreground'],
    'sidebar-accent': tokens.accent,
    'sidebar-accent-foreground': tokens['accent-foreground'],
    'sidebar-border': tokens.border,
    'sidebar-ring': tokens.ring,
  })

  // Shadows. In the dark a shadow cannot be seen, so a light top edge does the lifting.
  const tint: Oklch = { l: 0.22, c: spec.neutral.chroma * 2, h: spec.neutral.hue }
  const s = (a: number) => (dark ? `oklch(0 0 0 / ${Math.round(a * 420)}%)` : toCss(tint, a))
  const rim = dark
    ? `inset 0 1px 0 0 oklch(1 0 0 / 5%), 0 0 0 1px oklch(1 0 0 / 8%)`
    : `0 0 0 1px ${toCss(tint, 0.07)}`
  tokens['shadow-xs'] = `0 1px 2px 0 ${s(0.06)}`
  tokens['shadow-sm'] = `${rim}, 0 1px 2px -1px ${s(0.07)}, 0 2px 4px 0 ${s(0.04)}`
  tokens['shadow-md'] = `${rim}, 0 2px 4px -2px ${s(0.07)}, 0 6px 16px -4px ${s(0.09)}`
  tokens['shadow-lg'] = `${rim}, 0 4px 8px -4px ${s(0.08)}, 0 18px 40px -12px ${s(0.17)}`
  const panelEdge = {
    line: `0 0 0 1px ${tokens.border}`,
    lift: tokens['shadow-sm'],
    fill: dark ? `inset 0 1px 0 0 oklch(1 0 0 / 4%)` : '0 0 0 0 transparent',
  }
  tokens['shadow-panel'] = panelEdge[spec.edge] as string
  tokens.panel = toCss(held)
  return tokens
}

const SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'] as const

export function typeScale(spec: ThemeSpec) {
  const { base, ratio, displayTracking } = spec.type
  return SIZES.map((name, i) => {
    const power = i - 2
    // Small sizes shrink slowly so labels stay readable whatever the ratio.
    const size =
      power < 0
        ? Math.max(base + power * 1.5, 12 + (power + 2) * 0.5)
        : power === 0
          ? base
          : base * (1.125 * ratio ** (power - 1))
    const top = base * 1.125 * ratio ** 6
    const t = Math.max(0, Math.min(1, (size - base) / (top - base)))
    return {
      name,
      size: Math.round(size * 2) / 2,
      lineHeight: Number((1.55 - 0.53 * t ** 0.55).toFixed(3)),
      tracking: Number((power < 0 ? 0.004 * -power : displayTracking * t ** 0.6).toFixed(4)),
    }
  })
}

/** Schibsted needs a helper for its punctuation, see packages/tokens/fonts/README.md. */
const withPoints = (stack: string) => (stack.startsWith('"Schibsted') ? `"Kulfi UI Points", ${stack}` : stack)

/** Tokens that do not change between light and dark. */
export function shapeTokens(spec: ThemeSpec): Tokens {
  const t: Tokens = {}
  const r = spec.radius
  t.radius = px(r)
  // Capped, or a round theme turns checkboxes into radio buttons.
  t['radius-xs'] = px(Math.min(5, r, Math.max(2, r * 0.5)))
  t['radius-sm'] = px(Math.min(r, Math.max(2, r * 0.75)))
  t['radius-md'] = px(r)
  t['radius-lg'] = px(r * 1.25)
  t['radius-xl'] = px(r * 1.625)
  t['radius-2xl'] = px(r * 2.25)
  t.spacing = px(spec.unit)
  t['control-xs'] = px(Math.max(24, spec.control - 10))
  t['control-sm'] = px(spec.control - 5)
  t['control-md'] = px(spec.control)
  t['control-lg'] = px(spec.control + 8)
  t['font-sans'] = withPoints(spec.type.sans)
  t['font-display'] = withPoints(spec.type.display)
  t['font-mono'] = spec.type.mono
  t['font-weight-display'] = String(spec.type.displayWeight)
  if (spec.type.displayStretch) t['font-stretch-display'] = `${spec.type.displayStretch}%`
  for (const s of typeScale(spec)) {
    const fluid = ['4xl', '5xl', '6xl'].includes(s.name)
    const min = { '4xl': 0.8, '5xl': 0.68, '6xl': 0.58 }[s.name as '4xl'] ?? 1
    const low = s.size * min
    // Grows from a 360px phone to a 1280px screen.
    const slope = ((s.size - low) / (1280 - 360)) * 100
    t[`text-${s.name}`] = fluid
      ? `clamp(${px(low)}, ${px(low - (slope * 360) / 100)} + ${slope.toFixed(3)}vw, ${px(s.size)})`
      : px(s.size)
    t[`text-${s.name}--line-height`] = String(s.lineHeight)
    t[`text-${s.name}--letter-spacing`] = `${s.tracking}em`
  }
  const ms = (v: number) => `${Math.round(v * spec.pace)}ms`
  t['duration-press'] = ms(120)
  t['duration-quick'] = ms(150)
  t['duration-base'] = ms(200)
  t['duration-panel'] = ms(260)
  t['duration-drawer'] = ms(400)
  t['ease-out'] = 'cubic-bezier(0.23, 1, 0.32, 1)'
  t['ease-in-out'] = 'cubic-bezier(0.77, 0, 0.175, 1)'
  t['ease-drawer'] = 'cubic-bezier(0.32, 0.72, 0, 1)'
  t['spring-bounce'] = String(spec.bounce)
  return t
}

export function buildTheme(spec: ThemeSpec) {
  return { shape: shapeTokens(spec), light: colorTokens(spec, 'light'), dark: colorTokens(spec, 'dark') }
}
