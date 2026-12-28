import type { Tokens } from './build-theme.ts'
import { contrast, difference, type Oklch } from './color.ts'

/** Text and the surfaces it may sit on. WCAG AA asks for 4.5. */
export const TEXT_PAIRS: [text: string, surfaces: string[]][] = [
  ['foreground', ['background', 'sunken', 'card', 'popover', 'muted', 'accent', 'panel', 'selection']],
  ['muted-foreground', ['background', 'sunken', 'card', 'popover', 'muted', 'panel', 'accent']],
  ['primary-foreground', ['primary', 'primary-hover']],
  ['secondary-foreground', ['secondary', 'secondary-hover']],
  ['brand-foreground', ['brand', 'brand-hover']],
  ['active-foreground', ['active']],
  ['brand-text', ['background', 'sunken', 'card', 'panel', 'brand-soft', 'brand-soft-hover']],
  ...['success', 'warning', 'destructive', 'info'].flatMap((s): [string, string[]][] => [
    [`${s}-foreground`, [s, `${s}-hover`]],
    [`${s}-text`, ['background', 'card', 'panel', `${s}-soft`]],
  ]),
]

/** Control outlines and focus rings. WCAG asks for 3. */
export const LINE_PAIRS: [line: string, surfaces: string[]][] = [
  ['input', ['background', 'card', 'panel']],
  ['ring', ['background', 'card', 'panel']],
  ['active', ['background', 'card', 'panel']],
]

/** Fills and what they lie on. When these match, a button or a hovered row disappears. */
export const STEP_PAIRS: [fill: string, surfaces: string[]][] = [
  ['muted', ['background', 'card', 'panel', 'popover']],
  ['secondary', ['background', 'card', 'panel', 'popover']],
  ['secondary-hover', ['secondary', 'background', 'card', 'panel', 'popover']],
  ['accent', ['muted', 'background', 'card', 'panel', 'popover']],
  ['sidebar-accent', ['sidebar']],
  ...['brand', 'success', 'warning', 'destructive', 'info'].map((s): [string, string[]] => [
    `${s}-soft`,
    ['background', 'card', 'panel', 'popover'],
  ]),
  ['brand-soft-hover', ['brand-soft']],
]

/** The smallest step between two surfaces that people still see. */
export const VISIBLE_STEP = 0.02

export function readColor(v: string | undefined): Oklch {
  const m = v?.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/)
  if (!m) throw new Error(`not a colour: ${v}`)
  return { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]) }
}

export interface Measured {
  text: string
  surface: string
  ratio: number
  needs: number
}

/** Every pair that has to be readable, measured on the finished tokens of one mode. */
export function measurePairs(tokens: Tokens): Measured[] {
  const all = (pairs: [string, string[]][], needs: number) =>
    pairs.flatMap(([text, surfaces]) =>
      surfaces.map((surface) => ({
        text,
        surface,
        needs,
        ratio: contrast(readColor(tokens[text]), readColor(tokens[surface])),
      })),
    )
  return [...all(TEXT_PAIRS, 4.5), ...all(LINE_PAIRS, 3)]
}

/** Fills that cannot be told from the surface under them, on the finished tokens of one mode. */
export function hiddenFills(tokens: Tokens): { fill: string; surface: string; step: number }[] {
  return STEP_PAIRS.flatMap(([fill, surfaces]) =>
    surfaces.map((surface) => ({
      fill,
      surface,
      step: Number(difference(readColor(tokens[fill]), readColor(tokens[surface])).toFixed(4)),
    })),
  ).filter((p) => p.step < VISIBLE_STEP)
}
