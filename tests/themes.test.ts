import { describe, expect, it } from 'vitest'
import { buildTheme, measurePairs, type ThemeSpec, themes, typeScale } from '../packages/tokens/src/index.ts'

const unreadable = (spec: ThemeSpec) =>
  (['light', 'dark'] as const).flatMap((mode) =>
    measurePairs(buildTheme(spec)[mode])
      .filter((p) => p.ratio < p.needs)
      .map((p) => `${mode}: ${p.text} on ${p.surface} is ${p.ratio.toFixed(2)}`),
  )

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
