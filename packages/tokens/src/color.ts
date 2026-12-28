/**
 * Colour maths. No dependencies, so the same file runs in the token build,
 * in the docs theme editor and inside the MCP server.
 */

export interface Oklch {
  l: number
  c: number
  h: number
}

type Rgb = [number, number, number]

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)

function oklchToLinear({ l, c, h }: Oklch): Rgb {
  const rad = (h * Math.PI) / 180
  const a = c * Math.cos(rad)
  const b = c * Math.sin(rad)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
}

const fits = (rgb: Rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005)

/** Lowers chroma until the colour can be shown on an sRGB screen. Hue and lightness stay put. */
export function fitGamut(color: Oklch): Oklch {
  if (fits(oklchToLinear(color))) return color
  let low = 0
  let high = color.c
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2
    if (fits(oklchToLinear({ ...color, c: mid }))) low = mid
    else high = mid
  }
  return { ...color, c: low }
}

export function toRgb(color: Oklch): Rgb {
  return oklchToLinear(fitGamut(color)).map((v) =>
    Math.round(Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, v))))) * 255),
  ) as Rgb
}

export function toHex(color: Oklch): string {
  return `#${toRgb(color)
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`
}

export function fromHex(hex: string): Oklch {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean
  const [r, g, b] = [0, 2, 4].map((i) => toLinear(Number.parseInt(full.slice(i, i + 2), 16) / 255)) as Rgb
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(A, B),
    h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  }
}

const round = (v: number, d: number) => Number(v.toFixed(d))

export function toCss(color: Oklch, alpha?: number): string {
  const { l, c, h } = fitGamut(color)
  const tail = alpha === undefined ? '' : ` / ${round(alpha * 100, 1)}%`
  return `oklch(${round(l, 4)} ${round(c, 4)} ${round(h, 2)}${tail})`
}

export function luminance(color: Oklch): number {
  const [r, g, b] = toRgb(color).map((v) => toLinear(v / 255)) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2 contrast ratio, 1 to 21. Measured on the rounded sRGB colour people actually see. */
export function contrast(a: Oklch, b: Oklch): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** How far apart two colours look. 0.02 is about the smallest step people notice (CSS Color 4). */
export function difference(a: Oklch, b: Oklch): number {
  const turn = ((a.h - b.h) * Math.PI) / 180
  return Math.hypot(a.l - b.l, a.c - b.c * Math.cos(turn), b.c * Math.sin(turn))
}

/**
 * Finds the lightness closest to `against` that still reaches `target` contrast.
 * `direction` says which way to go: darker on light surfaces, lighter on dark ones.
 */
export function solveLightness(
  color: Oklch,
  against: Oklch,
  target: number,
  direction: 'darker' | 'lighter',
): Oklch {
  let near = against.l
  let far = direction === 'darker' ? 0 : 1
  if (contrast({ ...color, l: far }, against) < target) return { ...color, l: far }
  for (let i = 0; i < 28; i++) {
    const mid = (near + far) / 2
    if (contrast({ ...color, l: mid }, against) >= target) far = mid
    else near = mid
  }
  return { ...color, l: far }
}

export function mix(a: Oklch, b: Oklch, amount: number): Oklch {
  const rad = (d: number) => (d * Math.PI) / 180
  const ax = a.c * Math.cos(rad(a.h))
  const ay = a.c * Math.sin(rad(a.h))
  const bx = b.c * Math.cos(rad(b.h))
  const by = b.c * Math.sin(rad(b.h))
  const x = ax + (bx - ax) * amount
  const y = ay + (by - ay) * amount
  return {
    l: a.l + (b.l - a.l) * amount,
    c: Math.hypot(x, y),
    h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  }
}
