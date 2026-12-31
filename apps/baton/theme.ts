import type { ThemeSpec } from '../../packages/tokens/src/index.ts'

/**
 * Baton's own look, made by the same engine as the ten themes that come with Kulfi UI.
 * Everything is black, white and grey, because colour has one job here: it says who has the work.
 */
export const spec: ThemeSpec = {
  id: 'baton',
  title: 'Baton',
  look: 'Black on white with no colour of its own. Colour belongs to people.',
  goodFor: 'Baton, the issue tracker in this folder.',
  notFor: 'Anything else.',
  neutral: { hue: 260, chroma: 0.003 },
  brand: { l: 0.32, c: 0.012, h: 260 },
  primary: 'ink',
  leads: 'light',
  edge: 'line',
  radius: 6,
  control: 32,
  unit: 4,
  type: {
    sans: '"Archivo Variable", ui-sans-serif, system-ui, sans-serif',
    display: '"Archivo Variable", ui-sans-serif, system-ui, sans-serif',
    mono: '"Spline Sans Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
    base: 14.5,
    ratio: 1.24,
    displayWeight: 640,
    displayTracking: -0.028,
  },
  pace: 0.8,
  bounce: 0,
}

/** The website: the same decisions with more room, because people read it instead of working in it. */
export const siteSpec: ThemeSpec = {
  ...spec,
  id: 'baton-site',
  radius: 8,
  control: 42,
  unit: 4.25,
  type: {
    ...spec.type,
    base: 17,
    ratio: 1.3,
    displayWeight: 620,
    displayStretch: 118,
    displayTracking: -0.034,
  },
}
