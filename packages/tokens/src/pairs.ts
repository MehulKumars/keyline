import type { Tokens } from './build-theme.ts'
import { contrast, type Oklch } from './color.ts'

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
