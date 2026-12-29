import type { Oklch } from './color.ts'

/**
 * A theme is a short list of decisions. Everything else (about 90 variables per mode)
 * is worked out from it in build-theme.ts, with contrast solved instead of guessed.
 */
export interface ThemeSpec {
  id: string
  title: string
  /** One plain sentence on how it looks. */
  look: string
  /** What kind of product it suits. An agent reads this to choose. */
  goodFor: string
  /** Where it should not be used. */
  notFor: string
  neutral: { hue: number; chroma: number }
  brand: Oklch
  /**
   * Five series colours of its own, as turns from the brand hue with a lightness per mode. Only for a
   * brand that turns muddy at the shared lightness, such as orange. tests/charts.test.ts holds these too.
   */
  series?: { turn: number[]; light: number[]; dark: number[] }
  /** `ink` keeps main buttons neutral and saves the brand colour for links, focus and selection. */
  primary: 'ink' | 'brand'
  /** Mode the theme was drawn for first. Both always exist. */
  leads: 'light' | 'dark'
  /** `line`: panels are held by borders. `lift`: by shadow. `fill`: by a change of tone. */
  edge: 'line' | 'lift' | 'fill'
  /** Radius of a normal control in px. Other radii are derived from it. */
  radius: number
  /** Height of a normal control in px. */
  control: number
  /** Spacing unit in px. Tailwind's `p-4` is four of these. */
  unit: number
  type: {
    sans: string
    display: string
    mono: string
    /** Body size in px. */
    base: number
    /** How fast sizes grow from body to headline. */
    ratio: number
    displayWeight: number
    /** Width of headlines in percent, for a typeface with a width axis: 118 is wide, 80 is narrow. */
    displayStretch?: number
    /** Tracking of the largest size in em. Smaller sizes fall back towards 0. */
    displayTracking: number
  }
  /** Multiplies every duration. Under 1 is brisk. */
  pace: number
  /** Bounce of the `spring` presets, 0 to 0.4. */
  bounce: number
}

const SANS = 'ui-sans-serif, system-ui, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'

export const themes: ThemeSpec[] = [
  {
    id: 'primer',
    title: 'Primer',
    look: 'White surfaces, ink buttons and a deep evergreen that only marks what is active.',
    goodFor:
      'The safe start: product sites, web apps, developer tools and their docs, anything without a brand yet.',
    notFor: 'Products that need to be loud in the first second.',
    neutral: { hue: 165, chroma: 0.004 },
    brand: { l: 0.5, c: 0.105, h: 162 },
    primary: 'ink',
    leads: 'light',
    edge: 'line',
    radius: 8,
    control: 36,
    unit: 4,
    type: {
      sans: `"Schibsted Grotesk Variable", ${SANS}`,
      display: `"Schibsted Grotesk Variable", ${SANS}`,
      mono: `"Spline Sans Mono Variable", ${MONO}`,
      base: 15,
      ratio: 1.24,
      displayWeight: 620,
      displayTracking: -0.032,
    },
    pace: 1,
    bounce: 0,
  },
  {
    id: 'chalkline',
    title: 'Chalkline',
    look: 'Compact and blue, with tight corners and visible lines.',
    goodFor: 'Dense tools people keep open all day: dashboards, admin panels, monitors, editors.',
    notFor: 'Marketing pages that need air.',
    neutral: { hue: 255, chroma: 0.008 },
    brand: { l: 0.53, c: 0.19, h: 258 },
    primary: 'brand',
    leads: 'light',
    edge: 'line',
    radius: 5,
    control: 32,
    unit: 3.75,
    type: {
      sans: `"Hanken Grotesk Variable", ${SANS}`,
      display: `"Hanken Grotesk Variable", ${SANS}`,
      mono: `"Martian Mono Variable", ${MONO}`,
      base: 14,
      ratio: 1.2,
      displayWeight: 640,
      displayTracking: -0.026,
    },
    pace: 0.85,
    bounce: 0,
  },
  {
    id: 'folio',
    title: 'Folio',
    look: 'Bright paper, book type and an oxblood accent. Generous lines, few boxes.',
    goodFor: 'Reading from start to end: courses, handbooks, blogs, case studies, long explanations.',
    notFor: 'Data tables, settings screens, and docs people search in.',
    neutral: { hue: 25, chroma: 0.003 },
    brand: { l: 0.42, c: 0.135, h: 20 },
    primary: 'brand',
    leads: 'light',
    edge: 'fill',
    radius: 4,
    control: 38,
    unit: 4.25,
    type: {
      sans: `"Schibsted Grotesk Variable", ${SANS}`,
      display: `"Literata Variable", ui-serif, Georgia, serif`,
      mono: `"Spline Sans Mono Variable", ${MONO}`,
      base: 16,
      ratio: 1.26,
      displayWeight: 480,
      displayTracking: -0.022,
    },
    pace: 1.05,
    bounce: 0,
  },
  {
    id: 'enamel',
    title: 'Enamel',
    look: 'Pure white and black with a street-sign yellow and heavy, wide headlines.',
    goodFor: 'Launch pages, open source projects, events, anything that has to be noticed.',
    notFor: 'Calm products, health, finance, and games, which want Nightshift.',
    neutral: { hue: 0, chroma: 0 },
    brand: { l: 0.87, c: 0.178, h: 95 },
    primary: 'brand',
    leads: 'light',
    edge: 'fill',
    radius: 12,
    control: 40,
    unit: 4,
    type: {
      sans: `"Hanken Grotesk Variable", ${SANS}`,
      display: `"Bricolage Grotesque Variable", ${SANS}`,
      mono: `"Martian Mono Variable", ${MONO}`,
      base: 16,
      ratio: 1.33,
      displayWeight: 780,
      displayTracking: -0.038,
    },
    pace: 1,
    bounce: 0.18,
  },
  {
    id: 'lino',
    title: 'Lino',
    look: 'Soft, round and berry coloured, with panels that float.',
    goodFor: 'Phone apps and friendly consumer products.',
    notFor: 'Developer tools and dense data.',
    neutral: { hue: 345, chroma: 0.008 },
    brand: { l: 0.55, c: 0.2, h: 2 },
    primary: 'brand',
    leads: 'light',
    edge: 'lift',
    radius: 16,
    control: 44,
    unit: 4,
    type: {
      sans: `"Onest Variable", ${SANS}`,
      display: `"Onest Variable", ${SANS}`,
      mono: `"Spline Sans Mono Variable", ${MONO}`,
      base: 16,
      ratio: 1.25,
      displayWeight: 680,
      displayTracking: -0.03,
    },
    pace: 1.1,
    bounce: 0.25,
  },
  {
    id: 'nightshift',
    title: 'Nightshift',
    look: 'Cold slate in the dark with one pale ice light. Tall, narrow headlines.',
    goodFor: 'Games, films, music and media sites where pictures and video do the talking.',
    notFor: 'Text-heavy pages read in daylight.',
    neutral: { hue: 235, chroma: 0.014 },
    brand: { l: 0.84, c: 0.075, h: 205 },
    primary: 'brand',
    leads: 'dark',
    edge: 'fill',
    radius: 3,
    control: 38,
    unit: 4,
    type: {
      sans: `"Hanken Grotesk Variable", ${SANS}`,
      display: `"Big Shoulders Variable", ${SANS}`,
      mono: `"Martian Mono Variable", ${MONO}`,
      base: 16,
      ratio: 1.36,
      displayWeight: 700,
      displayTracking: -0.008,
    },
    pace: 1.15,
    bounce: 0,
  },
  {
    id: 'assay',
    title: 'Assay',
    look: 'Deep petrol, wide banknote headlines and figures that cannot be misread.',
    goodFor:
      'Serious products about money, health or law: banking, invoices, test results, insurance, anything where a wrong digit hurts.',
    notFor: 'Playful brands and pages that sell with big pictures.',
    neutral: { hue: 95, chroma: 0.004 },
    brand: { l: 0.42, c: 0.078, h: 218 },
    primary: 'brand',
    leads: 'light',
    edge: 'line',
    radius: 6,
    control: 40,
    unit: 4.25,
    type: {
      sans: `"Atkinson Hyperlegible Next Variable", ${SANS}`,
      display: `"Besley Variable", ui-serif, Georgia, serif`,
      mono: `"Atkinson Hyperlegible Mono Variable", ${MONO}`,
      base: 16,
      ratio: 1.2,
      displayWeight: 500,
      displayTracking: -0.026,
    },
    pace: 0.95,
    bounce: 0,
  },
  {
    id: 'awning',
    title: 'Awning',
    look: 'A sun-bleached orange with dark lettering on it, sturdy as a painted shop sign, on clean white.',
    goodFor:
      'Warm local places: bakeries, cafes, barbers, garden centres, markets, booking a table, small online shops.',
    notFor: 'Banks, clinics, and screens full of warnings, which its orange would drown.',
    neutral: { hue: 60, chroma: 0.005 },
    brand: { l: 0.72, c: 0.17, h: 55 },
    // Oranges, crate-label blue, leaves, berries, olives.
    series: {
      turn: [0, 195, 90, 310, 63],
      light: [0.65, 0.42, 0.55, 0.42, 0.55],
      dark: [0.72, 0.6, 0.75, 0.6, 0.78],
    },
    primary: 'brand',
    leads: 'light',
    edge: 'fill',
    radius: 10,
    control: 42,
    unit: 4.25,
    type: {
      sans: `"Cabin Variable", ${SANS}`,
      display: `"Signika Variable", ${SANS}`,
      mono: `"Spline Sans Mono Variable", ${MONO}`,
      base: 16.5,
      ratio: 1.28,
      displayWeight: 660,
      displayTracking: -0.022,
    },
    pace: 1.05,
    bounce: 0.1,
  },
  {
    id: 'decal',
    title: 'Decal',
    look: 'Swimming pool blue and fat knife-cut letters, on panels that sit up like stickers.',
    goodFor:
      'Bright tools for young makers: learning to code, drawing, animation, music making, classrooms and clubs.',
    notFor: 'Formal products, long reading and anything about money.',
    neutral: { hue: 215, chroma: 0.012 },
    brand: { l: 0.8, c: 0.135, h: 190 },
    primary: 'brand',
    leads: 'light',
    edge: 'lift',
    radius: 12,
    control: 44,
    unit: 4,
    type: {
      sans: `"Nunito Variable", ${SANS}`,
      display: `"Sour Gummy Variable", ${SANS}`,
      mono: `"Spline Sans Mono Variable", ${MONO}`,
      base: 16,
      ratio: 1.3,
      displayWeight: 740,
      displayTracking: -0.012,
    },
    pace: 0.9,
    bounce: 0.35,
  },
  {
    id: 'plumb',
    title: 'Plumb',
    look: 'Black, white and true grey with square corners, light headlines and a small touch of brass.',
    goodFor:
      'Quiet studio sites: architects, furniture makers, photographers, galleries, a portfolio where the work speaks first.',
    notFor: 'Products that need energy, and forms that need a loud button.',
    neutral: { hue: 0, chroma: 0 },
    brand: { l: 0.58, c: 0.105, h: 90 },
    primary: 'ink',
    leads: 'light',
    edge: 'line',
    radius: 0,
    control: 34,
    unit: 4.5,
    type: {
      sans: `"Familjen Grotesk Variable", ${SANS}`,
      display: `"Familjen Grotesk Variable", ${SANS}`,
      mono: `"Spline Sans Mono Variable", ${MONO}`,
      base: 15.5,
      ratio: 1.2,
      displayWeight: 420,
      displayTracking: -0.03,
    },
    pace: 1.25,
    bounce: 0,
  },
]

export const defaultTheme = themes[0] as ThemeSpec
