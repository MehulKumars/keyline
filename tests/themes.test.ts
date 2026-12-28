import { describe, expect, it } from 'vitest'
import {
  buildTheme,
  difference,
  hiddenFills,
  measurePairs,
  readColor,
  type ThemeSpec,
  themes,
  typeScale,
  VISIBLE_STEP,
} from '../packages/tokens/src/index.ts'

const unreadable = (spec: ThemeSpec) =>
  (['light', 'dark'] as const).flatMap((mode) =>
    measurePairs(buildTheme(spec)[mode])
      .filter((p) => p.ratio < p.needs)
      .map((p) => `${mode}: ${p.text} on ${p.surface} is ${p.ratio.toFixed(2)}`),
  )

const hidden = (spec: ThemeSpec) =>
  (['light', 'dark'] as const).flatMap((mode) =>
    hiddenFills(buildTheme(spec)[mode]).map((p) => `${mode}: ${p.fill} on ${p.surface} is ${p.step} apart`),
  )

describe('surfaces', () => {
  it.each(themes.map((t) => [t.id, t] as const))(
    '%s: fills can be seen on everything they lie on',
    (_, spec) => {
      expect(hidden(spec)).toEqual([])
    },
  )

  it.each(themes.filter((t) => t.edge === 'fill').map((t) => [t.id, t] as const))(
    '%s: panels held by tone can be told from the page',
    (_, spec) => {
      for (const mode of ['light', 'dark'] as const) {
        const t = buildTheme(spec)[mode]
        expect(difference(readColor(t.panel), readColor(t.background)), mode).toBeGreaterThanOrEqual(
          VISIBLE_STEP,
        )
      }
    },
  )

  it('holds for every way of drawing panels and any colour someone picks in the editor', () => {
    const base = themes[0] as ThemeSpec
    const bad = (['line', 'lift', 'fill'] as const).flatMap((edge) =>
      (['light', 'dark'] as const).flatMap((leads) =>
        [0, 90, 180, 270].flatMap((h) =>
          [0, 0.12, 0.3].flatMap((c) => {
            const spec = { ...base, edge, leads, brand: { l: 0.55, c, h }, neutral: { hue: h, chroma: 0.03 } }
            return [...hidden(spec), ...unreadable(spec)].map((p) => `${edge} ${h} ${c} ${p}`)
          }),
        ),
      ),
    )
    expect(bad).toEqual([])
  })
})

describe('contrast', () => {
  it.each(themes.map((t) => [t.id, t] as const))(
    '%s: text, outlines and focus rings can be read',
    (_, spec) => {
      expect(unreadable(spec)).toEqual([])
    },
  )

  it('holds for any brand colour someone picks in the editor', () => {
    const base = themes[0] as ThemeSpec
    const bad = [0, 60, 120, 180, 240, 300].flatMap((h) =>
      [0, 0.12, 0.3].flatMap((c) =>
        [0.2, 0.55, 0.95].flatMap((l) =>
          unreadable({ ...base, brand: { l, c, h }, neutral: { hue: h, chroma: 0.03 }, edge: 'lift' }),
        ),
      ),
    )
    expect(bad).toEqual([])
  })
})

describe('type scale', () => {
  it.each(themes.map((t) => [t.id, t] as const))('%s grows at every step', (_, spec) => {
    const sizes = typeScale(spec).map((s) => s.size)
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
    expect(new Set(sizes).size).toBe(sizes.length)
    expect(sizes[0]).toBeGreaterThanOrEqual(12)
  })
})
