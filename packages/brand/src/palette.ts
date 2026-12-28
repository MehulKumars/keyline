import {
  buildTheme,
  contrast,
  fromHex,
  type Oklch,
  solveLightness,
  type ThemeSpec,
  toHex,
} from '../../tokens/src/index.ts'

export interface Palette {
  paper: string
  sunken: string
  ink: string
  quiet: string
  line: string
  brand: string
  onBrand: string
  /** The readable shade of the brand colour, or ink where the brand is too pale for paper. */
  mark: string
  /** The brand colour cannot be seen on paper, so it needs a tile behind the mark. */
  pale: boolean
}

const read = (css: string | undefined): Oklch => {
  const m = css?.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/)
  if (!m) throw new Error(`not a colour: ${css}`)
  return { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]) }
}

export function palettes(spec: ThemeSpec): { light: Palette; dark: Palette } {
  const theme = buildTheme(spec)
  const pick = (mode: 'light' | 'dark'): Palette => {
    const t = theme[mode]
    const hex = (name: string) => toHex(read(t[name]))
    const visible = contrast(read(t.brand), read(t.background)) >= 3
    return {
      paper: hex('background'),
      sunken: hex('sunken'),
      ink: hex('foreground'),
      quiet: hex('muted-foreground'),
      line: hex('border-strong'),
      brand: hex('brand'),
      onBrand: hex('brand-foreground'),
      mark: visible ? hex('brand-text') : hex('foreground'),
      pale: !visible,
    }
  }
  return { light: pick('light'), dark: pick('dark') }
}

export const ratio = (a: string, b: string) => contrast(fromHex(a), fromHex(b))

/** One colour that can be seen on both white and near-black browser tabs, for files that cannot change. */
export const bothWays = (hex: string) =>
  toHex(solveLightness(fromHex(hex), { l: 1, c: 0, h: 0 }, 4, 'darker'))
