import { describe, expect, it } from 'vitest'
import { buildTheme, contrast, themes, toRgb } from '../packages/tokens/src/index.ts'

type Vec = [number, number, number]

/* Machado, Oliveira and Fernandes (2009), full severity, on linear RGB. */
const PROTAN: Vec[] = [
  [0.152286, 1.052583, -0.204868],
  [0.114503, 0.786281, 0.099216],
  [-0.003882, -0.048116, 1.051998],
]
const DEUTAN: Vec[] = [
  [0.367322, 0.860646, -0.227968],
  [0.280085, 0.672501, 0.047413],
  [-0.01182, 0.04294, 0.968881],
]

const read = (value = '') => {
  const [l = 0, c = 0, h = 0] = (value.match(/[\d.]+/g) ?? []).map(Number)
  return { l, c, h }
}
const linear = (value: string) =>
  toRgb(read(value)).map((v) => {
    const x = v / 255
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  }) as Vec
const see = (rgb: Vec, m: Vec[]) =>
  m.map((row) => Math.min(1, Math.max(0, row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]))) as Vec
const oklab = ([r, g, b]: Vec): Vec => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
const apart = (a: Vec, b: Vec) => {
  const [x, y] = [oklab(a), oklab(b)]
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}

describe.each(themes.map((t) => [t.id, t] as const))('%s chart colours', (_, spec) => {
  it.each(['light', 'dark'] as const)('%s: neighbours stay apart and show on a panel', (mode) => {
    const tokens = buildTheme(spec)[mode]
    const series = [1, 2, 3, 4, 5].map((i) => tokens[`chart-${i}`] as string)
    series.forEach((value, i) => {
      expect(contrast(read(value), read(tokens.card)), `chart-${i + 1} on card`).toBeGreaterThanOrEqual(3)
      expect(contrast(read(value), read(tokens.panel)), `chart-${i + 1} on panel`).toBeGreaterThanOrEqual(3)
      const next = series[i + 1]
      if (!next) return
      const [a, b] = [linear(value), linear(next)]
      const pair = `chart-${i + 1} and chart-${i + 2}`
      expect(apart(a, b), `${pair}, full colour`).toBeGreaterThanOrEqual(15)
      for (const m of [PROTAN, DEUTAN])
        expect(apart(see(a, m), see(b, m)), `${pair}, colour blind`).toBeGreaterThanOrEqual(8)
    })
  })

  it('keeps the first series in the brand hue', () => {
    for (const mode of ['light', 'dark'] as const) {
      const first = read(buildTheme(spec)[mode]['chart-1'])
      expect(Math.abs(first.h - spec.brand.h)).toBeLessThan(1)
    }
  })
})
