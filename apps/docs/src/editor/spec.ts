import { type ThemeSpec, themes } from '@tokens/themes'

/** The type of each theme is a pairing that was chosen and tuned together, so it is picked as one. */
export const PAIRINGS = themes
  .filter((t, i) => themes.findIndex((o) => o.type.display === t.type.display) === i)
  .map((t) => {
    const name = (f: string) => (f.split(',')[0] as string).replaceAll('"', '').replace(' Variable', '')
    const [display, sans] = [name(t.type.display), name(t.type.sans)]
    return { id: t.id, type: t.type, title: display === sans ? display : `${display} with ${sans}` }
  })

export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'my-theme'

const tidy = (v: number, d = 3) => Number(v.toFixed(d))
const between = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))

export const LIMITS = {
  radius: [0, 20],
  control: [28, 48],
  unit: [3.25, 4.75],
  base: [13, 18],
  ratio: [1.15, 1.4],
  pace: [0.7, 1.4],
  bounce: [0, 0.4],
} as const

/** A theme as a short readable address, so a link is enough to share it. */
export function toHash(s: ThemeSpec) {
  const pairing = PAIRINGS.find((p) => p.type.display === s.type.display)?.id ?? 'primer'
  return new URLSearchParams({
    name: s.title,
    brand: [tidy(s.brand.l), tidy(s.brand.c), tidy(s.brand.h, 1)].join(' '),
    grey: [tidy(s.neutral.hue, 1), tidy(s.neutral.chroma, 4)].join(' '),
    button: s.primary,
    edge: s.edge,
    leads: s.leads,
    shape: [s.radius, s.control, s.unit].join(' '),
    type: [pairing, s.type.base, s.type.ratio].join(' '),
    move: [s.pace, s.bounce].join(' '),
  }).toString()
}

/** Reads an address back. Anything missing or strange falls back, so a broken link still opens. */
export function fromHash(hash: string, fallback: ThemeSpec): ThemeSpec {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  if (!q.has('brand')) return fallback
  const numbers = (key: string) => (q.get(key) ?? '').split(' ').map(Number)
  const num = (v: number | undefined, low: number, high: number, other: number) =>
    v === undefined || Number.isNaN(v) ? other : between(v, low, high)
  const one = <T extends string>(key: string, of: readonly T[], other: T) =>
    of.includes(q.get(key) as T) ? (q.get(key) as T) : other

  const [l, c, h] = numbers('brand')
  const [hue, chroma] = numbers('grey')
  const [radius, control, unit] = numbers('shape')
  const [pairing = '', base, ratio] = (q.get('type') ?? '').split(' ')
  const [pace, bounce] = numbers('move')
  const type = PAIRINGS.find((p) => p.id === pairing)?.type ?? fallback.type
  const title = (q.get('name') ?? '').slice(0, 40) || 'My theme'
  return {
    ...fallback,
    id: slug(title),
    title,
    brand: {
      l: num(l, 0.2, 0.95, fallback.brand.l),
      c: num(c, 0, 0.3, fallback.brand.c),
      h: num(h, 0, 360, fallback.brand.h),
    },
    neutral: {
      hue: num(hue, 0, 360, fallback.neutral.hue),
      chroma: num(chroma, 0, 0.03, fallback.neutral.chroma),
    },
    primary: one('button', ['ink', 'brand'], fallback.primary),
    edge: one('edge', ['line', 'lift', 'fill'], fallback.edge),
    leads: one('leads', ['light', 'dark'], fallback.leads),
    radius: num(radius, ...LIMITS.radius, fallback.radius),
    control: num(control, ...LIMITS.control, fallback.control),
    unit: num(unit, ...LIMITS.unit, fallback.unit),
    type: {
      ...type,
      base: num(Number(base), ...LIMITS.base, type.base),
      ratio: num(Number(ratio), ...LIMITS.ratio, type.ratio),
    },
    pace: num(pace, ...LIMITS.pace, fallback.pace),
    bounce: num(bounce, ...LIMITS.bounce, fallback.bounce),
  }
}

/** The words a made theme needs, since an agent chooses by them. */
export const starter = (from: ThemeSpec): ThemeSpec => ({
  ...from,
  id: 'my-theme',
  title: 'My theme',
  look: `Made in the Keyline editor, starting from ${from.title}.`,
  goodFor: 'Say what kind of product this is for.',
  notFor: 'Say where it should not be used.',
})

/**
 * Characters, not dice. Each one is a set of choices that belong together, and only the
 * freedom inside it is random. That is what keeps a shuffled theme usable.
 */
const CHARACTERS = [
  {
    name: 'dense tool',
    radius: [2, 6],
    control: [30, 33],
    unit: [3.5, 3.75],
    base: [13.5, 14],
    ratio: [1.17, 1.21],
    pace: [0.8, 0.9],
    bounce: [0, 0],
    edge: ['line'],
    primary: ['brand', 'ink'],
    fonts: ['chalkline', 'primer'],
  },
  {
    name: 'calm product',
    radius: [6, 10],
    control: [35, 38],
    unit: [4, 4],
    base: [15, 15.5],
    ratio: [1.2, 1.25],
    pace: [0.95, 1.05],
    bounce: [0, 0],
    edge: ['line', 'fill'],
    primary: ['ink', 'brand'],
    fonts: ['primer', 'lino', 'chalkline'],
  },
  {
    name: 'reading',
    radius: [2, 5],
    control: [37, 40],
    unit: [4.25, 4.5],
    base: [16, 17],
    ratio: [1.22, 1.28],
    pace: [1, 1.1],
    bounce: [0, 0],
    edge: ['fill', 'line'],
    primary: ['ink', 'brand'],
    fonts: ['folio'],
  },
  {
    name: 'friendly app',
    radius: [13, 19],
    control: [42, 46],
    unit: [4, 4.25],
    base: [15.5, 16.5],
    ratio: [1.22, 1.27],
    pace: [1.05, 1.15],
    bounce: [0.15, 0.3],
    edge: ['lift'],
    primary: ['brand'],
    fonts: ['lino', 'enamel'],
  },
  {
    name: 'loud launch',
    radius: [0, 14],
    control: [40, 44],
    unit: [4, 4.25],
    base: [16, 16],
    ratio: [1.32, 1.38],
    pace: [0.95, 1.15],
    bounce: [0, 0.2],
    edge: ['fill'],
    primary: ['brand', 'ink'],
    fonts: ['enamel', 'nightshift'],
  },
] as const

/** Colour families that hold up as a brand colour. The worn-out blue-violet is left out. */
const COLOURS = [
  { l: [0.42, 0.56], c: [0.09, 0.17], h: [0, 60] },
  { l: [0.6, 0.7], c: [0.16, 0.2], h: [30, 55] },
  { l: [0.4, 0.55], c: [0.08, 0.12], h: [140, 200] },
  { l: [0.45, 0.57], c: [0.12, 0.19], h: [235, 268] },
  { l: [0.48, 0.58], c: [0.16, 0.21], h: [320, 360] },
  { l: [0.82, 0.88], c: [0.14, 0.18], h: [85, 130] },
  { l: [0.8, 0.86], c: [0.06, 0.1], h: [170, 235] },
] as const

export function shuffle(now: ThemeSpec, random = Math.random): ThemeSpec {
  const any = <T>(of: readonly T[]) => of[Math.floor(random() * of.length)] as T
  const from = ([low, high]: readonly [number, number], step: number) =>
    tidy(Math.round((low + (high - low) * random()) / step) * step)
  const like = any(CHARACTERS)
  const colour = any(COLOURS)
  const brand = { l: from(colour.l, 0.01), c: from(colour.c, 0.005), h: from(colour.h, 1) }
  const type = PAIRINGS.find((p) => p.id === any(like.fonts))?.type ?? now.type
  return {
    ...now,
    brand,
    // A grey leans to the brand or to the other side of the wheel. Anything between looks dirty.
    neutral: { hue: any([brand.h, brand.h, (brand.h + 180) % 360]), chroma: from([0, 0.011], 0.001) },
    primary: any(like.primary),
    edge: any(like.edge),
    radius: from(like.radius, 1),
    control: from(like.control, 1),
    unit: from(like.unit, 0.25),
    type: { ...type, base: from(like.base, 0.5), ratio: from(like.ratio, 0.01) },
    pace: from(like.pace, 0.05),
    bounce: from(like.bounce, 0.05),
  }
}

/** The theme as it is written in themes.ts. */
export function toSource(s: ThemeSpec) {
  const q = (v: string) => (v.includes("'") ? JSON.stringify(v) : `'${v}'`)
  const n = (v: number) => String(tidy(v, 4))
  return `{
  id: ${q(s.id)},
  title: ${q(s.title)},
  look: ${q(s.look)},
  goodFor: ${q(s.goodFor)},
  notFor: ${q(s.notFor)},
  neutral: { hue: ${n(s.neutral.hue)}, chroma: ${n(s.neutral.chroma)} },
  brand: { l: ${n(s.brand.l)}, c: ${n(s.brand.c)}, h: ${n(s.brand.h)} },
  primary: '${s.primary}',
  leads: '${s.leads}',
  edge: '${s.edge}',
  radius: ${n(s.radius)},
  control: ${n(s.control)},
  unit: ${n(s.unit)},
  type: {
    sans: ${q(s.type.sans)},
    display: ${q(s.type.display)},
    mono: ${q(s.type.mono)},
    base: ${n(s.type.base)},
    ratio: ${n(s.type.ratio)},
    displayWeight: ${n(s.type.displayWeight)},
    displayTracking: ${n(s.type.displayTracking)},
  },
  pace: ${n(s.pace)},
  bounce: ${n(s.bounce)},
}
`
}
